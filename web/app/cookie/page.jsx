'use client';
import { useState, useEffect } from 'react';
import ToolNav from '../nav';
import Eroe from '../eroe';
import oggetto from '../img/matita.webp';
import oggettoM from '../img/matita-m.webp';
import { useLang, Rich } from '../i18n';

// Cookie policy di Beacon, nelle 6 lingue dell'interfaccia, con la stessa struttura in 10
// punti della cookie policy Complianz di lucarimediotti.com (richiesta di Luca, 2026-12-14):
// stesso ordine, stesse voci per servizio (Utilizzo, Condivisione dei dati, Nome/Scadenza/Funzione).
// Ogni voce è MISURATA, non dichiarata a memoria: Chrome headless pulito su produzione,
// 2026-12-14. Prima del consenso 0 cookie e localStorage vuoto (gira solo Cloudflare Web
// Analytics, senza stato); dopo «Accetta» _ga e _ga_TTR2BKE0T3 su .lucarimediotti.com.
// Se cambia consent.jsx, i18n.jsx o lo script GA, va rifatta la misura.
// Nomi, domini e «localStorage» restano fuori da t(): non si traducono.
export default function CookiePolicy() {
  const { t } = useLang();

  // Email composta dopo il montaggio, come l'offuscamento di Complianz: non finisce in
  // chiaro né nel repo pubblico né nell'HTML del server (dove Cloudflare la riscriverebbe
  // e React segnalerebbe un'idratazione diversa).
  const [mail, setMail] = useState('');
  useEffect(() => setMail(['rimediotti.luca', 'gmail.com'].join('@')), []);

  // Punto 6: un blocco per servizio, come in Complianz. t() letterali: il test li cerca.
  const servizi = [
    {
      nome: 'Beacon', cat: t('Funzionale'),
      uso: t('Beacon salva poche voci per ricordare le tue scelte.'),
      condivisione: t('Questi dati non sono condivisi con terze parti.'),
      voci: [
        ['beacon-consent', 'localStorage', t('persistente'), t('Salva la tua scelta nel banner: statistiche accettate o rifiutate.')],
        ['beacon-lang', 'localStorage', t('persistente'), t('Copia della lingua scelta, usata quando manca il cookie lr_lang.')],
        ['lr_lang', 'cookie · .lucarimediotti.com', t('1 anno'), t('Memorizza la lingua selezionata, anche su lucarimediotti.com. Si crea solo se usi Beacon in una lingua diversa dall’italiano.')],
      ],
    },
    {
      nome: 'Cloudflare Web Analytics', cat: t('Statistiche anonime'),
      uso: t('Usiamo Cloudflare Web Analytics per contare le visite in forma aggregata. Non salva nulla nel browser: per questo funziona anche senza consenso.'),
      condivisione: t('Cloudflare tratta i dati per nostro conto e non li usa per profilarti. Per ulteriori informazioni leggi la'),
      link: ['https://www.cloudflare.com/privacypolicy/', t('Dichiarazione sulla privacy di Cloudflare')],
      voci: [],
    },
    {
      nome: 'Google Analytics', cat: t('Statistiche'),
      uso: t('Usiamo Google Analytics 4 per le statistiche di Beacon. Si carica solo se accetti nel banner: prima, il browser non contatta Google. I dati restano in Google Analytics per 14 mesi.'),
      condivisione: t('Il fornitore è Google Ireland Limited. Google può trattare i dati anche negli Stati Uniti: Google LLC è certificata nel Data Privacy Framework UE-USA e Svizzera-USA. Per ulteriori informazioni leggi la'),
      link: ['https://business.safety.google/privacy/', t('Dichiarazione sulla privacy di Google Analytics')],
      voci: [
        ['_ga', 'cookie · .lucarimediotti.com', t('2 anni'), t('Distingue i visitatori con un numero casuale, per contare e tracciare le visualizzazioni delle pagine.')],
        ['_ga_TTR2BKE0T3', 'cookie · .lucarimediotti.com', t('2 anni'), t('Conserva lo stato della sessione, per contare e tracciare le visualizzazioni delle pagine.')],
      ],
      nota: t('I due cookie valgono per tutto il dominio lucarimediotti.com, quindi anche per il sito principale.'),
    },
  ];

  return (
    <>
      <ToolNav tag="Cookie" />

      <main>
        <Eroe img={oggetto} piccola={oggettoM} nome="matita">
        <header className="hero">
          <a className="back-home" href="https://lucarimediotti.com">&larr; {t('Torna a lucarimediotti.com')}</a>
          <div className="kicker">{t('Cookie policy · aggiornata il 14 dicembre 2026')}</div>
          <h1><Rich s="Cookie policy di *Beacon*" /></h1>
          <p className="lede">{t('Si applica ai cittadini e ai residenti permanenti legali dello Spazio Economico Europeo e della Svizzera, come la cookie policy di lucarimediotti.com.')}</p>
        </header>

        </Eroe>

        <div className="chiara taglio"><div className="wrap">
        <section className="policy">
          <h2>{t('1. Introduzione')}</h2>
          <p>{t('Beacon, lo strumento gratuito di Luca Rimediotti su beacon.lucarimediotti.com (di seguito: «Beacon»), utilizza i cookie e altre tecnologie correlate (per comodità, tutte le tecnologie sono chiamate «cookie»). Alcuni cookie vengono inseriti da terze parti che abbiamo ingaggiato. Qui sotto ti spieghiamo quali sono e a cosa servono.')}</p>
          <p>{t('Beacon è un sottodominio di lucarimediotti.com: per il sito principale vale la sua cookie policy.')}{' '}
            <a href="https://lucarimediotti.com/cookie-policy/">{t('Cookie policy di lucarimediotti.com')}</a></p>

          <h2>{t('2. Cosa sono i cookie?')}</h2>
          <p>{t('I cookie sono piccoli file di testo che il tuo browser salva sul computer o su altri dispositivi quando visiti un sito. Le informazioni che contengono possono essere rispedite ai nostri server, o a quelli di terze parti, alla visita successiva.')}</p>

          <h2>{t('3. Cosa sono gli script?')}</h2>
          <p>{t('Uno script è un pezzo di codice che fa funzionare Beacon in modo corretto e interattivo. Viene eseguito sui nostri server o sul tuo dispositivo.')}</p>

          <h2>{t('4. Cos’è un web beacon?')}</h2>
          <p>{t('Un web beacon (o pixel tag) è un piccolo pezzo di testo o di immagine, invisibile, che serve a monitorare il traffico di un sito.')}</p>
          <p>{t('Beacon non ne inserisce di propri: il nome viene dal faro. Usano una tecnica simile Cloudflare Web Analytics, senza cookie, e Google Analytics, solo con il tuo consenso (vedi il punto 6).')}</p>

          <h2>{t('5. Cookie')}</h2>
          <h3>{t('5.1 Cookie tecnici o funzionali')}</h3>
          <p>{t('Alcuni cookie assicurano il corretto funzionamento di Beacon e ricordano le tue preferenze, come la lingua e la scelta fatta nel banner. Così non devi ripeterle a ogni visita. Possiamo inserirli senza il tuo consenso.')}</p>
          <h3>{t('5.2 Cookie statistici')}</h3>
          <p>{t('Usiamo i cookie statistici per capire come viene usato Beacon e migliorarlo. Ti chiediamo il permesso prima di inserirli.')}</p>
          <h3>{t('5.3 Cookie di marketing/tracciamento')}</h3>
          <p>{t('I cookie di marketing creano profili per mostrare pubblicità o per seguirti su più siti. Beacon non ne usa: in Google Analytics pubblicità, personalizzazione degli annunci e Google Signals sono disattivati.')}</p>

          <h2>{t('6. Cookie inseriti')}</h2>
          {servizi.map((s) => (
            <div className="ck-svc" key={s.nome}>
              <h3>{s.nome} <span className="ck-tag">{s.cat}</span></h3>
              <h4>{t('Utilizzo')}</h4>
              <p>{s.uso}</p>
              <h4>{t('Condivisione dei dati')}</h4>
              <p>{s.condivisione}{s.link && <>{' '}<a href={s.link[0]}>{s.link[1]}</a>.</>}</p>
              {s.voci.length > 0 ? (
                <table className="ck-table">
                  <thead><tr><th scope="col">{t('Nome')}</th><th scope="col">{t('Scadenza')}</th><th scope="col">{t('Funzione')}</th></tr></thead>
                  <tbody>
                    {s.voci.map(([nome, tipo, scad, funz]) => (
                      <tr key={nome}>
                        <td data-label={t('Nome')}><code>{nome}</code><span className="ck-meta">{tipo}</span></td>
                        <td data-label={t('Scadenza')}>{scad}</td>
                        <td data-label={t('Funzione')}>{funz}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : <p className="ck-none">{t('Nessun cookie e nessuna voce salvata nel browser.')}</p>}
              {s.nota && <p>{s.nota}</p>}
            </div>
          ))}

          <h2>{t('7. Consenso')}</h2>
          <p>{t('Alla prima visita Beacon mostra un banner che spiega i cookie statistici. Se clicchi «Accetta», ci dai il permesso di usare Google Analytics come descritto in questa cookie policy; se clicchi «Rifiuta», Google Analytics non viene caricato.')}</p>
          <h3>{t('7.1 Gestisci le tue impostazioni di consenso')}</h3>
          <p>{t('Puoi cambiare scelta quando vuoi, da questo pulsante o da «Cookie» in fondo a ogni pagina.')}</p>
          {/* data-consent-open: lo intercetta il listener di consent.jsx, come il bottone del footer. */}
          <div className="consent-btns"><button type="button" data-consent-open>{t('Cambia la tua scelta')}</button></div>
          <p>{t('Se rifiuti dopo aver accettato, la pagina si ricarica senza Google Analytics. I cookie _ga già salvati restano nel browser finché non li cancelli dalle sue impostazioni.')}</p>

          <h2>{t('8. Abilitare, disabilitare e cancellare i cookie')}</h2>
          <p>{t('Puoi usare il browser per cancellare i cookie in modo automatico o manuale, per impedire che alcuni vengano inseriti o per ricevere un avviso ogni volta che un sito ne inserisce uno. Le istruzioni sono nella guida del tuo browser.')}</p>
          <p>{t('Se disattivi tutti i cookie, Beacon potrebbe non funzionare correttamente. Se cancelli cookie e dati dei siti, alla visita successiva Beacon ti chiederà di nuovo il consenso.')}</p>

          <h2>{t('9. I tuoi diritti in relazione ai dati personali')}</h2>
          <p>{t('Hai questi diritti sui tuoi dati personali:')}</p>
          <ul className="ck-rights">
            <li>{t('Sapere perché servono i tuoi dati personali, cosa succede loro e per quanto tempo vengono conservati.')}</li>
            <li>{t('Diritto di accesso: puoi accedere ai dati personali che ti riguardano e che conosciamo.')}</li>
            <li>{t('Diritto di rettifica: puoi completare, correggere, cancellare o bloccare i tuoi dati personali quando vuoi.')}</li>
            <li>{t('Se ci hai dato il consenso, puoi revocarlo e chiedere di cancellare i tuoi dati personali.')}</li>
            <li>{t('Diritto alla portabilità: puoi chiedere tutti i tuoi dati al titolare e trasferirli a un altro titolare.')}</li>
            <li>{t('Diritto di opposizione: puoi opporti al trattamento dei tuoi dati. Rispetteremo la tua scelta, salvo motivi validi per trattarli.')}</li>
          </ul>
          <p>{t('Per esercitare questi diritti scrivici ai contatti del punto 10. Se hai un reclamo su come trattiamo i tuoi dati vorremmo saperlo, ma puoi anche rivolgerti all’autorità di controllo: in Svizzera l’IFPDT, nell’Unione europea l’autorità del tuo Paese.')}</p>
          <p>{t('Tutti i dettagli sono nell’informativa privacy di lucarimediotti.com, in italiano.')}{' '}
            <a href="https://lucarimediotti.com/privacy-policy/">{t('Informativa privacy')}</a></p>

          <h2>{t('10. Dettagli di contatto')}</h2>
          <p>{t('Per domande e commenti su questa cookie policy, contattaci a questi recapiti:')}</p>
          {/* Indirizzo come nell'informativa privacy (CAP e comune, senza via): il repo è pubblico. */}
          <address className="ck-contact">
            Luca Rimediotti<br />
            6528 Camorino, {t('Ticino, Svizzera')}<br />
            {t('Sito web')}: <a href="https://lucarimediotti.com">https://lucarimediotti.com</a><br />
            {mail && <>{t('Email')}: <a href={'mailto:' + mail}>{mail}</a></>}
          </address>
        </section>
        </div></div>
      </main>
    </>
  );
}
