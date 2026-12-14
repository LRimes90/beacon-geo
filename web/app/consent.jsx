'use client';
import { useEffect, useState } from 'react';
import { useLang } from './i18n';
import { langPath } from './locales';

// GA4 di Beacon (proprietà 566715952, stream «beacon web»).
// Consenso «basic»: gtag.js si carica SOLO dopo «Accetta». Prima della scelta,
// o dopo «Rifiuta», il browser non fa nessuna richiesta a Google.
const GA_ID = 'G-TTR2BKE0T3';
const KEY = 'beacon-consent'; // 'granted' | 'denied'

// localStorage può lanciare (navigazione privata, storage bloccato): senza
// scelta salvata il banner riappare, che è il comportamento sicuro.
function readChoice() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}
function writeChoice(v) {
  try { localStorage.setItem(KEY, v); } catch { /* resta valida per questa pagina */ }
}

function loadGa() {
  if (window.__beaconGa) return;
  window.__beaconGa = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  // Solo statistica: niente pubblicità né Google Signals.
  window.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, { allow_google_signals: false });
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);
}

export default function Consent() {
  const { t, lang } = useLang();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const v = readChoice();
    if (v === 'granted') loadGa();
    else if (v !== 'denied') setOpen(true);
    // Il bottone «Cookie» del footer (Server Component, senza handler) riapre la scelta.
    const reopen = (e) => { if (e.target.closest('[data-consent-open]')) setOpen(true); };
    document.addEventListener('click', reopen);
    return () => document.removeEventListener('click', reopen);
  }, []);

  const choose = (v) => {
    const prima = readChoice();
    writeChoice(v);
    setOpen(false);
    if (v === 'granted') loadGa();
    // gtag.js già in pagina non si scarica: ricaricando parte senza GA.
    // ga-disable ferma subito anche l'hit di uscita pagina che GA4 manda al reload.
    else if (prima === 'granted' || window.__beaconGa) {
      window['ga-disable-' + GA_ID] = true;
      location.reload();
    }
  };

  if (!open) return null;
  return (
    <div className="consent" role="region" aria-label={t('Consenso ai cookie')}>
      <p>
        {t('Usiamo Google Analytics per capire come viene usato Beacon. Parte solo se accetti.')}{' '}
        {/* Pagina propria: la policy di lucarimediotti.com (Complianz, solo italiano) non nomina Beacon. */}
        <a href={langPath(lang, '/cookie')}>{t('Cookie policy')}</a>
      </p>
      {/* Stesso peso visivo per le due scelte: rifiutare deve essere facile quanto accettare. */}
      <div className="consent-btns">
        <button type="button" onClick={() => choose('denied')}>{t('Rifiuta')}</button>
        <button type="button" onClick={() => choose('granted')}>{t('Accetta')}</button>
      </div>
    </div>
  );
}
