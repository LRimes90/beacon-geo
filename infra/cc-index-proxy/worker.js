// Proxy di sola lettura verso l'indice di Common Crawl, usato da audit.js quando
// index.commoncrawl.org rifiuta la connessione dal server di produzione (dic. 2026).
// Non è un proxy aperto: solo GET, solo i path dell'indice, solo gli IP elencati nel
// secret ALLOW_IPS (separati da virgola, impostato con `wrangler secret put ALLOW_IPS`).
const PATH_OK = /^\/(collinfo\.json|CC-MAIN-\d{4}-\d{2}-index)$/;

export default {
  async fetch(req, env) {
    const { pathname, search } = new URL(req.url);
    const ip = req.headers.get('CF-Connecting-IP') || '';
    const allow = (env.ALLOW_IPS || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (req.method !== 'GET' || !allow.includes(ip) || !PATH_OK.test(pathname)) {
      return new Response('forbidden', { status: 403 });
    }
    // 521 = Common Crawl ha rifiutato la connessione dall'IP di uscita di Cloudflare: arriva in
    // ~0,2 s e un altro tentativo esce spesso da un IP accettato (misurato il 14/12: 4 su 8 al primo
    // colpo). Gli altri 5xx (504 dopo ~10 s) passano così come sono.
    let res;
    for (let i = 0; i < 3; i++) {
      res = await fetch('https://index.commoncrawl.org' + pathname + search, {
        headers: { 'User-Agent': 'beacon-geo cc-index-proxy (+https://beacon.lucarimediotti.com/)' },
      });
      if (res.status !== 521) break;
    }
    return new Response(res.body, {
      status: res.status,
      headers: { 'Content-Type': res.headers.get('Content-Type') || 'text/plain; charset=utf-8' },
    });
  },
};
