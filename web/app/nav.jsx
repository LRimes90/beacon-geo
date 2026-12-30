'use client';
import { useEffect, useRef, useState } from 'react';
import { useLang } from './i18n';
import { LANGS } from './translations';
import { langPath } from './locales';
import Marchio from './marchio';

// Menu condiviso dei tool Beacon. Aggiungere un tool = una riga in TOOLS.
const TOOLS = [
  { href: '/', key: 'geo', label: 'GEO checker' },
  { href: '/a11y', key: 'a11y', label: 'Accessibilità' },
  { href: '/perf', key: 'perf', label: 'Performance' },
  { href: '/aiact', key: 'aiact', label: 'AI Act' },
  { href: '/report', key: 'report', label: 'Report completo' },
];

// Stessi disegni di lucarimediotti.com (inc/i18n.php). SVG: Windows non mostra le emoji-bandiera.
const BANDIERE = {
  it: <><rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#CE2B37"/></>,
  en: <><rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" strokeWidth="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" strokeWidth="1.5"/><path d="M15 0V20M0 10H30" stroke="#fff" strokeWidth="6"/><path d="M15 0V20M0 10H30" stroke="#C8102E" strokeWidth="3.5"/></>,
  de: <><rect width="30" height="20" fill="#FFCE00"/><rect width="30" height="13.34" fill="#DD0000"/><rect width="30" height="6.67" fill="#000"/></>,
  fr: <><rect width="10" height="20" fill="#002395"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ED2939"/></>,
  es: <><rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/></>,
  pt: <><rect width="30" height="20" fill="#FF0000"/><rect width="12" height="20" fill="#006600"/><circle cx="12" cy="10" r="3.5" fill="#FFCC00"/></>,
};

function Lingue() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-switch" role="group" aria-label="Lingua">
      {LANGS.map((l) => (
        <button key={l.code} type="button" className={'lang' + (l.code === lang ? ' active' : '')}
          aria-label={l.label} aria-pressed={l.code === lang} onClick={() => setLang(l.code)}>
          <svg viewBox="0 0 30 20" aria-hidden="true" focusable="false">{BANDIERE[l.code]}</svg>
        </button>
      ))}
    </div>
  );
}

export default function ToolNav({ active, tag }) {
  const { t, lang } = useLang();
  const [menuOpen, setMenuOpen] = useState(false);
  const lingue = useRef(null);

  // Come su lucarimediotti.com: il pannello lingue si chiude con un clic fuori o con Esc.
  useEffect(() => {
    const chiudi = (e) => {
      const d = lingue.current;
      if (!d.open) return;
      if (e.type === 'click' ? !d.contains(e.target) : e.key === 'Escape') {
        d.open = false;
        if (e.type === 'keydown') d.querySelector('summary').focus();
      }
    };
    document.addEventListener('click', chiudi);
    document.addEventListener('keydown', chiudi);
    return () => { document.removeEventListener('click', chiudi); document.removeEventListener('keydown', chiudi); };
  }, []);

  // Desktop: voci in linea e sigla della lingua. Mobile (≤900px, via CSS): un solo pannello,
  // aperto da .menu-open, con le voci e in fondo le bandiere.
  const cls = 'topbar' + (menuOpen ? ' menu-open' : '');

  return (
    <header className={cls + ' scura'}>
      <div className="bar-in">
        <a className="brand" href={langPath(lang, '/')} style={{ textDecoration: 'none' }}>
          <Marchio />Beacon{tag && <span className="tag">{t(tag)}</span>}
        </a>

        <nav className="toolmenu" aria-label={t('Strumenti Beacon')}>
          {TOOLS.map((tool) => (
            <a key={tool.key} href={langPath(lang, tool.href)}
               className={'toollink' + (tool.key === active ? ' on' : '')}
               aria-current={tool.key === active ? 'page' : undefined}
               onClick={() => setMenuOpen(false)}>{t(tool.label)}</a>
          ))}
          <Lingue />
        </nav>

        <details className="lingue" ref={lingue}>
          <summary aria-label={`Lingua: ${lang.toUpperCase()}`}><span className="sigla">{lang.toUpperCase()}</span></summary>
          <Lingue />
        </details>

        {/* Solo mobile: hamburger → X, apre la tendina voci. */}
        <button className={'burger' + (menuOpen ? ' open' : '')} type="button"
          aria-label="Menu" aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}>
          <span /><span /><span />
        </button>
      </div>
    </header>
  );
}
