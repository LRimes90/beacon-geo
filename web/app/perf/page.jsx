'use client';
import { useState } from 'react';
import ToolNav from '../nav';
import Eroe, { Esito } from '../eroe';
import oggetto from '../img/movimento.webp';
import oggettoM from '../img/movimento-m.webp';
import Turnstile from '../turnstile';
import { useLang, Rich } from '../i18n';
import DeviceSwitch from '../device-switch';

const color = (s) => (s >= 90 ? 'var(--good)' : s >= 50 ? 'var(--warn)' : 'var(--crit)');
const pin = (st) => (st === 'good' ? 'pin' : st === 'crit' ? 'pc' : 'pn');
const mark = (st) => (st === 'good' ? '✓' : st === 'crit' ? '✕' : '▲');
const verdict = (s) => (s >= 90 ? 'Ottimo (Lighthouse >90)' : s >= 50 ? 'Da migliorare' : 'Critico');

export default function Perf() {
  const { t, lang } = useLang(); // lang: inviata all'API → locale PageSpeed nella lingua della UI
  const [url, setUrl] = useState('');
  const [device, setDevice] = useState('mobile');
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');
  const [tk, setTk] = useState(''); // token Turnstile (vuoto = inerte)

  async function run(e) {
    e.preventDefault();
    setLoading(true); setErr(''); setRes(null);
    try {
      const r = await fetch('/api/perf', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url, desktop: true, turnstileToken: tk, lang }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || t('Analisi fallita — riprova tra poco.'));
      setRes(data);
    } catch (e2) { setErr(String(e2.message || e2)); }
    finally { setLoading(false); }
  }

  // l'API restituisce la misura mobile con quella desktop nel campo `desktop`
  const cur = res && (device === 'desktop' ? res.desktop : res);
  const p = cur?.result;

  return (
    <>
      <ToolNav active="perf" tag="performance" />

      <main>
        <Eroe img={oggetto} piccola={oggettoM} nome="movimento">
        <header className="hero">
                    <a className="back-home" href="https://lucarimediotti.com">&larr; {t('Torna a lucarimediotti.com')}</a>
          <div className="kicker">Performance · Core Web Vitals · Lighthouse</div>
          <h1><Rich s="Quanto è *veloce* il tuo sito?" /></h1>
          <p className="lede">{t('Punteggio Lighthouse reale e Core Web Vitals via PageSpeed Insights di Google — gli stessi numeri che usano i motori di ricerca.')}</p>
        </header>

        <form onSubmit={run} aria-busy={loading}>
          <input type="text" placeholder={t('iltuosito.it')} value={url} onChange={(e) => setUrl(e.target.value)} aria-label={t('Indirizzo del sito da analizzare')} />
          <button type="submit" className="go" disabled={loading || !url}>{loading ? t('Misuro…') : t('Misura →')}</button>
        </form>
        <Turnstile onToken={setTk} />

        {err && <p className="err">⚠ {err}</p>}

        </Eroe>

        {res && <div className="chiara taglio"><div className="wrap"><Esito>
        <div><DeviceSwitch device={device} onChange={setDevice} /></div>

        {cur && !cur.ok && (
          <aside className="notice" style={{ marginTop: 18 }}><span>{t('Misurazione non riuscita:')} {cur.reason}</span></aside>
        )}

        {p && (
          <>
            <header className="rhead">
              <div style={{ fontFamily: 'var(--serif)', fontWeight: 560, letterSpacing: '-.05em', lineHeight: 1, fontSize: 'clamp(64px, 8vw, 120px)', color: color(p.score) }}>{p.score}<span style={{ fontSize: 18, letterSpacing: 0, color: 'var(--muted)' }}>/100</span></div>
              <div className="rmeta">
                <div className="host">{cur.url}</div>
                <div className="verdict">{t(verdict(p.score))}</div>
                <div className="sub">{t('Lighthouse · strategia')} {cur.strategy}{p.field ? ` · ${t('dati reali utenti:')} ${p.field.category}` : ''}</div>
              </div>
            </header>

            <section className="rights" style={{ marginTop: 22 }}>
              <div className="rt">Core Web Vitals <span className="info">— {t('misurati in laboratorio')}</span></div>
              <ul>
                {p.metrics.map((m, i) => (
                  <li key={i}><span className={pin(m.status)}>{mark(m.status)}</span> {m.name} — {m.detail}</li>
                ))}
              </ul>
            </section>

            {p.opportunities.length > 0 && (
              <section className="fixes">
                <h3>{t('Dove guadagnare velocità')}</h3>
                <ul>{p.opportunities.map((o, i) => <li key={i}>{o.title} <em style={{ color: 'var(--muted)' }}>(~{(o.savingsMs / 1000).toFixed(1)}s)</em></li>)}</ul>
              </section>
            )}
          </>
        )}
        </Esito></div></div>}
      </main>
    </>
  );
}
