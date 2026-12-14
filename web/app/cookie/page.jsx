'use client';
import ToolNav from '../nav';
import { useLang, Rich } from '../i18n';

// Cookie policy di Beacon, nelle 6 lingue dell'interfaccia. Prima il banner rimandava
// alla policy di lucarimediotti.com (Complianz, solo italiano), che non nomina Beacon.
// Ogni voce qui è MISURATA, non dichiarata a memoria: Chrome headless pulito su
// produzione, 2026-12-14. Prima del consenso 0 cookie e localStorage vuoto (gira solo
// Cloudflare Web Analytics, senza stato); dopo «Accetta» _ga e _ga_TTR2BKE0T3 su
// .lucarimediotti.com. Se cambia consent.jsx, i18n.jsx o lo script GA, va rifatta la misura.
// Nomi, domini e «localStorage» restano fuori da t(): non si traducono.
export default function CookiePolicy() {
  const { t } = useLang();
  return (
    <>
      <ToolNav tag="Cookie" />

      <main className="wrap">
        <header className="hero">
          <a className="back-home" href="https://lucarimediotti.com">&larr; {t('Torna a lucarimediotti.com')}</a>
          <div className="kicker">{t('Cookie policy · aggiornata il 14 dicembre 2026')}</div>
          <h1><Rich s="Cosa salva *Beacon* nel tuo browser" /></h1>
          <p className="lede">{t('Beacon è uno strumento gratuito di Luca Rimediotti. Qui trovi tutto quello che salva nel tuo browser: poche voci tecniche e, solo se accetti, Google Analytics.')}</p>
        </header>

        <section className="policy">
          <h2>{t('Senza consenso: solo l’indispensabile')}</h2>
          <p>{t('Queste voci fanno funzionare Beacon e non tracciano nessuno: non serve il consenso.')}</p>
          <ul className="ck">
            <li><code>beacon-consent</code> <span className="ck-meta">localStorage</span>
              {t('Ricorda se hai accettato o rifiutato le statistiche. Resta finché non la cancelli dal browser.')}</li>
            <li><code>lr_lang</code> <span className="ck-meta">cookie · .lucarimediotti.com · {t('1 anno')}</span>
              {t('Ricorda la lingua scelta, anche su lucarimediotti.com. Si crea solo se usi Beacon in una lingua diversa dall’italiano.')}</li>
            <li><code>beacon-lang</code> <span className="ck-meta">localStorage</span>
              {t('Copia della lingua scelta, usata quando il cookie qui sopra manca.')}</li>
            <li><code>Cloudflare Web Analytics</code> <span className="ck-meta">{t('nessun cookie')}</span>
              {t('Conta le visite senza cookie e senza salvare nulla nel browser: per questo parte anche senza consenso.')}</li>
          </ul>

          <h2>{t('Con il tuo consenso: Google Analytics 4')}</h2>
          <p>{t('Ci dice quali pagine e strumenti di Beacon vengono usati, in forma aggregata. Si carica solo se lo accetti nel banner: prima, il browser non contatta Google.')}</p>
          <p>{t('Pubblicità, personalizzazione degli annunci e Google Signals sono disattivati.')}</p>
          <ul className="ck">
            <li><code>_ga</code> <span className="ck-meta">cookie · .lucarimediotti.com · {t('2 anni')}</span>
              {t('Distingue un visitatore dall’altro con un numero casuale.')}</li>
            <li><code>_ga_TTR2BKE0T3</code> <span className="ck-meta">cookie · .lucarimediotti.com · {t('2 anni')}</span>
              {t('Conserva lo stato della sessione.')}</li>
          </ul>
          <p>{t('I due cookie valgono per tutto il dominio lucarimediotti.com, quindi anche per il sito principale. I dati restano in Google Analytics per 14 mesi.')}</p>
          <p>{t('Fornitore: Google Ireland Limited. Google può trattare i dati anche negli Stati Uniti: Google LLC è certificata nel Data Privacy Framework UE-USA e Svizzera-USA.')}{' '}
            <a href="https://business.safety.google/privacy/">{t('Privacy di Google')}</a></p>

          <h2>{t('Cambiare idea')}</h2>
          <p>{t('Puoi cambiare scelta quando vuoi, da questo pulsante o da «Cookie» in fondo a ogni pagina.')}</p>
          {/* data-consent-open: lo intercetta il listener di consent.jsx, come il bottone del footer. */}
          <div className="consent-btns"><button type="button" data-consent-open>{t('Cambia la tua scelta')}</button></div>
          <p>{t('Se rifiuti dopo aver accettato, la pagina si ricarica senza Google Analytics. I cookie _ga già salvati restano nel browser finché non li cancelli dalle sue impostazioni.')}</p>

          <h2>{t('Titolare e diritti')}</h2>
          <p>{t('Titolare del trattamento è Luca Rimediotti, Camorino (Svizzera). Contatti, diritti e reclami sono nell’informativa privacy di lucarimediotti.com, in italiano.')}{' '}
            <a href="https://lucarimediotti.com/privacy-policy/">{t('Informativa privacy')}</a></p>
        </section>
      </main>
    </>
  );
}
