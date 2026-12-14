#!/usr/bin/env node
// audit.js — orchestratore CLI di Beacon.
// Uso:  node audit.js <url> [--json] [--llms]
//   --json  stampa il report in JSON (per pipeline/batch)
//   --llms  stampa il llms.txt generato per il sito
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { fetchText, head, traceRedirects, parseRobots, normUrl, AI_CRAWLERS, LIVE_UA, BROWSER_UA, wordCount, headFlags } from './src/lib.js';
import { robotsDirectives } from './src/seoTech.js';
import { analyzeAccess, analyzeAgentFiles, analyzeStructured, analyzeReadability, analyzeAnswerability, analyzeOffsite, analyzeRights, analyzeTech, analyzeAgentReady, parseContentUsage, detectWebmcp, CATEGORY_LABELS } from './src/analyzers.js';
import { makeT, normalizeLang } from './src/messages/index.js';
import { generateLlmsTxt } from './src/llmstxt.js';
import { renderHtml, htmlToPdf } from './src/render.js';
import { toMarkdown, toHtml } from './src/report.js';
import WEIGHTS, { PROFILE } from './weights.mjs';

const __dir = dirname(fileURLToPath(import.meta.url));


// i18n: `lang` (default 'it') seleziona la lingua di check, fix e notice — la CLI
// e le chiamate esistenti restano invariate (fallback italiano).
// Sonde B3, in parallelo: http:// della stessa pagina, catena di redirect dell'URL
// analizzato (si ritraccia solo se l'URL ha cambiato indirizzo), variante www/non-www.
async function seoProbes(url, finalUrl) {
  const u = new URL(url);
  const alt = new URL(url);
  alt.hostname = u.hostname.startsWith('www.') ? u.hostname.slice(4) : 'www.' + u.hostname;
  const httpUrl = 'http://' + u.host + '/';
  const [http, www, chain] = await Promise.all([
    u.protocol === 'https:' ? traceRedirects(httpUrl) : Promise.resolve(null),
    traceRedirects(alt.origin + '/'),
    finalUrl !== url ? traceRedirects(url) : Promise.resolve({ ok: true, hops: [], finalUrl }),
  ]);
  return { http, www: { ...www, variant: alt.hostname }, chain };
}

export async function audit(rawUrl, { renderJs = false, lang = 'it' } = {}) {
  const L = normalizeLang(lang);
  const t = makeT(L);
  const url = normUrl(rawUrl);
  const origin = new URL(url).origin;
  const host = new URL(url).host;

  // Common Crawl parte subito: il CDX impiega 4,5-10,6 s (misura 2026-12-14) e così si
  // sovrappone alla scansione invece di sommarsi. commonCrawl non lancia mai eccezioni.
  const ccP = commonCrawl(host);

  // 1) pagina servita (browser UA) + robots.txt in parallelo
  const [page, robotsRes] = await Promise.all([
    fetchText(url),
    fetchText(origin + '/robots.txt'),
  ]);
  const html = page.body || '';
  const robotsTxt = robotsRes.ok ? robotsRes.body : '';
  const robots = parseRobots(robotsTxt);

  // 2) robots.txt: quali crawler AI sono ammessi (solo parsing, 0 richieste)
  const robotsAllowed = {};
  for (const ua of AI_CRAWLERS) robotsAllowed[ua] = robotsTxt ? robots.isAllowed(ua, '/') : true;

  // 2b) sonde di rete per i controlli B3 (http→https, catena redirect, www): partono ora
  // e girano in parallelo al resto della scansione (timeout 5 s ciascuna, mai bloccanti).
  const probesP = page.ok ? seoProbes(url, page.finalUrl || url) : Promise.resolve(null);

  // 3) fetch live impersonando alcuni UA (in parallelo, timeout breve)
  const liveResults = await Promise.all(LIVE_UA.map((ua) => head(url, { ua }).then((r) => [ua, r])));
  const liveFetch = Object.fromEntries(liveResults);

  // 4) probe file per agenti (in parallelo)
  const paths = {
    llmsTxt: '/llms.txt', sitemap: '/sitemap.xml', skillMd: '/skill.md',
    mcpJson: '/.well-known/mcp.json', agentSkills: '/.well-known/agent-skills/index.json',
  };
  const probes = await Promise.all(Object.entries(paths).map(([k, p]) => head(origin + p).then((r) => [k, r.ok])));
  const files = Object.fromEntries(probes);
  files.robotsTxt = robotsRes.ok;
  files.sitemap = files.sitemap || robots.sitemaps.length > 0;

  // segnali diritti AI (informativi): TDMRep, licenza contenuti, Content-Signal
  const tdmrep = await head(origin + '/.well-known/tdmrep.json');
  const rights = analyzeRights({
    tdmrep: tdmrep.ok,
    license: headFlags(html).license,
    contentSignal: /content-signal/i.test(robotsTxt),
  }, L);

  // 5) Common Crawl best-effort (mai bloccante) + rendering JS opzionale (on-demand)
  const [inCommonCrawl, render] = await Promise.all([
    ccP,
    renderJs ? renderHtml(url, { ua: BROWSER_UA }) : Promise.resolve({ ok: false, reason: 'disattivato (usa --js)' }),
  ]);
  const renderedHtml = render.ok ? render.html : null;

  // standard d'avanguardia (informativi): AIPREF, Web Bot Auth (diagnostico), WebMCP
  const agentReady = analyzeAgentReady({
    contentUsage: parseContentUsage(page.headers?.get?.('content-usage'), robotsTxt),
    botAuth: {
      browserOk: page.ok,
      aiOk: Object.values(liveFetch).filter((r) => r.ok).length,
      aiTotal: Object.keys(liveFetch).length,
    },
    webmcp: { rendered: !!renderedHtml, api: detectWebmcp(renderedHtml || html) },
    conventions: { skillMd: files.skillMd, mcpJson: files.mcpJson, agentSkills: files.agentSkills },
  }, L);

  // 6) analizzatori (funzioni pure)
  const results = {
    access: analyzeAccess({ robotsAllowed, liveFetch }, L),
    agentFiles: analyzeAgentFiles(files, L),
    structured: analyzeStructured(html, L),
    readability: analyzeReadability({ served: html, rendered: renderedHtml }, L),
    // Sul post-render se disponibile: una SPA senza JS non ha contenuto da giudicare
    // e la categoria si dichiarerebbe unmeasured per un motivo sbagliato.
    answerability: analyzeAnswerability({ served: renderedHtml || html, host }, L),
    offsite: analyzeOffsite({ ccbotAllowed: robotsAllowed['CCBot'], inCommonCrawl }, L),
  };

  // 7) punteggio complessivo pesato
  const weights = WEIGHTS; // importato come modulo JS: sopravvive al bundling (no ENOENT)
  let total = 0, wsum = 0;
  // Un modulo marcato `unmeasured` esce dalla media: un servizio esterno giù non
  // deve abbassare il voto di un sito che non è cambiato. Vedi analyzeOffsite().
  for (const k of Object.keys(CATEGORY_LABELS)) {
    if (results[k].unmeasured) continue;
    total += results[k].score * weights[k];
    wsum += weights[k];
  }
  const overall = wsum ? Math.round(total / wsum) : 0;

  // fondamentali tecnici (informativo, con allarmi forti)
  const noindex = headFlags(html).noindex; // tagAttrs: lineare, attributi in qualsiasi ordine
  const finalUrl = page.finalUrl || url;
  const seo = { html, headers: page.headers, finalUrl, robotsOk: robotsRes.ok, robotsTxt, probes: await probesP };
  const tech = analyzeTech({
    https: finalUrl.startsWith('https://'),
    noindex,
    viewport: headFlags(html).viewport,
    statusOk: page.ok,
    seo,
  }, L);

  // avviso quando il risultato rischia di essere fuorviante (non un errore: l'analisi c'è comunque)
  const words = wordCount(html);
  let notice = null;
  if (!page.ok) notice = { type: 'unreachable', msg: t('notice.unreachable') };
  else if (noindex || robotsDirectives(page.headers, '').headerNoindex) notice = { type: 'noindex', msg: t('notice.noindex') };
  else if (words < 60 && !renderJs) notice = { type: 'maybe-spa', msg: t('notice.maybeSpa') };

  return { url, host, lang: L, profile: PROFILE, fetchedOk: page.ok, overall, categories: results, rights, agentReady, tech, files, html, notice, render: { active: renderJs, ok: render.ok, reason: render.reason } };
}

export async function auditHtmlSnapshot(rawUrl, html, { lang = 'it' } = {}) {
  const L = normalizeLang(lang);
  const url = normUrl(rawUrl);
  const origin = new URL(url).origin;
  const host = new URL(url).host;

  const robotsRes = await fetchText(origin + '/robots.txt');
  const robotsTxt = robotsRes.ok ? robotsRes.body : '';
  const robots = parseRobots(robotsTxt);

  const robotsAllowed = {};
  for (const ua of AI_CRAWLERS) robotsAllowed[ua] = robotsTxt ? robots.isAllowed(ua, '/') : true;

  const liveFetch = {};
  for (const ua of LIVE_UA) liveFetch[ua] = { ok: true, status: 200, snapshot: true };

  const paths = {
    llmsTxt: '/llms.txt', sitemap: '/sitemap.xml', skillMd: '/skill.md',
    mcpJson: '/.well-known/mcp.json', agentSkills: '/.well-known/agent-skills/index.json',
  };
  const probes = await Promise.all(Object.entries(paths).map(([k, p]) => head(origin + p).then((r) => [k, r.ok])));
  const files = Object.fromEntries(probes);
  files.robotsTxt = robotsRes.ok;
  files.sitemap = files.sitemap || robots.sitemaps.length > 0;

  const tdmrep = await head(origin + '/.well-known/tdmrep.json');
  const rights = analyzeRights({
    tdmrep: tdmrep.ok,
    license: headFlags(html).license,
    contentSignal: /content-signal/i.test(robotsTxt),
  }, L);

  // Su snapshot non ci sono header HTTP né fetch live reali: AIPREF si legge solo
  // dal robots.txt e Web Bot Auth non è diagnosticabile (liveFetch è simulato).
  const agentReady = analyzeAgentReady({
    contentUsage: parseContentUsage(null, robotsTxt),
    botAuth: { browserOk: true, aiOk: LIVE_UA.length, aiTotal: LIVE_UA.length },
    webmcp: { rendered: false, api: detectWebmcp(html) },
    conventions: { skillMd: files.skillMd, mcpJson: files.mcpJson, agentSkills: files.agentSkills },
  }, L);

  const inCommonCrawl = await commonCrawl(host);
  const results = {
    access: analyzeAccess({ robotsAllowed, liveFetch }, L),
    agentFiles: analyzeAgentFiles(files, L),
    structured: analyzeStructured(html, L),
    readability: analyzeReadability({ served: html, rendered: null }, L),
    answerability: analyzeAnswerability({ served: html, host }, L),
    offsite: analyzeOffsite({ ccbotAllowed: robotsAllowed['CCBot'], inCommonCrawl }, L),
  };

  let total = 0, wsum = 0;
  for (const k of Object.keys(CATEGORY_LABELS)) {
    if (results[k].unmeasured) continue; // vedi analyzeOffsite(): servizio esterno giù ≠ difetto del sito
    total += results[k].score * WEIGHTS[k];
    wsum += WEIGHTS[k];
  }
  const overall = wsum ? Math.round(total / wsum) : 0;

  const noindex = headFlags(html).noindex; // tagAttrs: lineare, attributi in qualsiasi ordine
  // Snapshot: niente header né sonde di rete, i controlli che le richiedono sono omessi.
  const tech = analyzeTech({
    https: url.startsWith('https://'),
    noindex,
    viewport: headFlags(html).viewport,
    statusOk: true,
    seo: { html, headers: null, finalUrl: url, robotsOk: robotsRes.ok, robotsTxt, probes: null },
  }, L);

  const words = wordCount(html);
  let notice = { type: 'snapshot', msg: 'Audit eseguito su snapshot HTML fornito, non su fetch pubblico della pagina.' };
  if (words < 60) notice = { type: 'snapshot-short', msg: 'Snapshot HTML molto breve: il risultato potrebbe essere incompleto.' };

  return {
    url,
    host,
    lang: L,
    profile: PROFILE,
    fetchedOk: true,
    snapshot: true,
    overall,
    categories: results,
    rights,
    agentReady,
    tech,
    files,
    html,
    notice,
    render: { active: false, ok: false, reason: 'snapshot HTML' },
  };
}

// Common Crawl pubblica un indice nuovo ogni ~2 mesi: un id fisso invecchia e i siti
// nati dopo risultano "non indicizzati" per sempre (canmedticino.ch veniva dato assente
// pur essendo in CC-MAIN-2026-30). Risolviamo l'indice più recente da collinfo.json.
const CC_FALLBACK_INDEX = 'CC-MAIN-2026-30';
let ccIndexCache = null;

// Dal server di produzione index.commoncrawl.org rifiuta la connessione dall'IP di uscita
// dell'hosting (ticket Namecheap NC-DXO-8990, dic. 2026). Solo su rifiuto o reset si ripassa
// dal Worker Cloudflare cc-index-proxy, che accetta soltanto gli IP autorizzati: altrove
// (CLI sul Mac) la chiamata diretta riesce e il Worker non entra. Timeout e 5xx restano
// risposte di Common Crawl e non cambiano strada.
const CC_DIRECT = 'https://index.commoncrawl.org';
const CC_PROXY = 'https://cc-index-proxy.rimeacul.workers.dev';
async function ccFetch(path, ms) {
  for (const base of [CC_DIRECT, CC_PROXY]) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms);
    try {
      return await fetch(base + path, { signal: ctrl.signal });
    } catch (e) {
      const code = e && e.cause && e.cause.code;
      if (base === CC_PROXY || (code !== 'ECONNREFUSED' && code !== 'ECONNRESET')) throw e;
    } finally { clearTimeout(t); }
  }
}
async function latestCcIndex() {
  if (ccIndexCache) return ccIndexCache;
  try {
    // ccFetch libera il timer nel finally: se la fetch lancia, non tiene vivo il processo per 3 s.
    // 3 s: collinfo.json risponde in 0,1-0,4 s (misura 2026-12-14); se manca si usa CC_FALLBACK_INDEX.
    const res = await ccFetch('/collinfo.json', 3000);
    if (!res.ok) return CC_FALLBACK_INDEX;
    const list = await res.json();
    // collinfo.json è ordinato dal più recente; "id" è già nella forma CC-MAIN-YYYY-WW.
    ccIndexCache = (Array.isArray(list) && list[0] && list[0].id) || CC_FALLBACK_INDEX;
    return ccIndexCache;
  } catch { return CC_FALLBACK_INDEX; }
}

async function commonCrawl(host) {
  // Il CDX di Common Crawl è lento a freddo: misurati 9s alla prima query e 1,8s
  // sulle successive. Con il timeout a 6s ogni run "pulita" ricadeva su null e il
  // punteggio offsite restava bloccato a 60 anche per host effettivamente indicizzati.
  // Sui 5xx niente secondo tentativo: il 2026-12-10 il CDX rispondeva 504 dopo ~10s e il
  // retry portava /api/audit a 27-37s per arrivare comunque a null.
  // 11s e un solo tentativo (misura 2026-12-14, 20 host): le risposte valide arrivano in
  // 4,5-10,6s, oltre ~10,1s il gateway di Common Crawl risponde già 504. Sotto gli 11s si
  // perdono misure vere; oltre, si aspetta e basta.
  const index = await latestCcIndex();
  const path = `/${index}-index?url=${encodeURIComponent(host)}%2F*&output=json&limit=1`;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await ccFetch(path, 11000);
      // 404 = nessuna cattura per quell'host: risposta valida, non indisponibilità.
      if (res.status === 404) return false;
      if (res.status >= 500) return null;
      if (!res.ok) continue;
      const txt = await res.text();
      return txt.trim().length > 0;
    } catch { return null; } // timeout o errore rete: un secondo giro raddoppierebbe l'attesa
  }
  return null;
}

// ---------- output CLI ----------
const verdict = (s) => (s >= 80 ? 'Buono' : s >= 60 ? 'Discreto' : s >= 40 ? 'Da migliorare' : 'Critico');
const C = { good: '\x1b[32m', warn: '\x1b[33m', crit: '\x1b[31m', info: '\x1b[36m', dim: '\x1b[2m', bold: '\x1b[1m', reset: '\x1b[0m' };
const dot = { good: '●', warn: '▲', crit: '✕', info: '·' };

function printReport(r) {
  console.log(`\n${C.bold}Beacon · ${r.host}${C.reset}  ${C.dim}${r.url}${C.reset}`);
  console.log(`${C.bold}Punteggio: ${r.overall}/100${C.reset}  (${verdict(r.overall)})`);
  console.log(`${C.dim}profilo pesi: ${r.profile} · rendering JS: ${r.render.ok ? 'attivo (post-render)' : 'no-JS — ' + r.render.reason}${C.reset}\n`);
  for (const [k, label] of Object.entries(CATEGORY_LABELS)) {
    const cat = r.categories[k];
    const bar = '█'.repeat(Math.round(cat.score / 5)).padEnd(20, '░');
    console.log(`${label.padEnd(28)} ${bar} ${String(cat.score).padStart(3)}/100`);
    for (const c of cat.checks) {
      const col = C[c.status] || '';
      console.log(`  ${col}${dot[c.status]}${C.reset} ${c.name} ${C.dim}— ${c.detail}${C.reset}`);
      if (c.fix) console.log(`     ${C.dim}↳ ${c.fix}${C.reset}`);
    }
    console.log('');
  }
  for (const [label, cat] of [['Standard d\'avanguardia', r.agentReady], ['Segnali e diritti AI', r.rights], ['Fondamentali tecnici', r.tech]]) {
    if (!cat) continue;
    console.log(`${C.dim}${label} — informativo, non incide sul punteggio${C.reset}`);
    for (const c of cat.checks) console.log(`  ${C[c.status] || ''}${dot[c.status]}${C.reset} ${c.name} ${C.dim}— ${c.detail}${C.reset}`);
    console.log('');
  }
}

// entrypoint
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const args = process.argv.slice(2);
  const url = args.find((a) => !a.startsWith('--'));
  if (!url) { console.error('Uso: node audit.js <url> [--js] [--json] [--md] [--html] [--pdf] [--llms]'); process.exit(1); }
  const date = new Date().toISOString().slice(0, 10);
  const r = await audit(url, { renderJs: args.includes('--js') });
  if (args.includes('--llms')) { console.log(generateLlmsTxt(r.html, r.url)); }
  else if (args.includes('--json')) { const { html, ...rest } = r; console.log(JSON.stringify(rest, null, 2)); }
  else if (args.includes('--md')) { console.log(toMarkdown(r, { date })); }
  else if (args.includes('--html')) { console.log(toHtml(r, { date })); }
  else if (args.includes('--pdf')) {
    const out = `beacon-${r.host}.pdf`;
    const res = await htmlToPdf(toHtml(r, { date }), out);
    console.log(res.ok ? `✓ PDF salvato: ${res.path}` : `PDF non generato: ${res.reason}`);
  } else printReport(r);
}
