import { headers } from 'next/headers';
import 'flag-icons/css/flag-icons.min.css';
import './globals.css';
import BackToTop from './back-to-top';
import Consent from './consent';
import { LangProvider } from './i18n';
import { LOCALES, langPath } from './locales';

const SITE = 'https://beacon.lucarimediotti.com';
const TITLE = 'Beacon — le AI leggono il tuo sito?';
const DESC = 'Controlla robots.txt, llms.txt e dati JSON-LD con un fetch dal vivo di 5 crawler AI. Checker gratuito di AI-readiness e GEO per il tuo sito.';

// Titolo e descrizione per lingua: sono gli unici due testi che devono esistere
// lato server (i dizionari di `translations/` vivono nei client component).
const META = {
  it: [TITLE, DESC],
  en: ['Beacon — do AIs read your site?',
    'Check robots.txt, llms.txt and JSON-LD data with a live fetch from 5 AI crawlers. Free AI-readiness and GEO checker for your site.'],
  de: ['Beacon — lesen KI-Systeme deine Website?',
    'Prüfe robots.txt, llms.txt und JSON-LD-Daten mit einem Live-Fetch von 5 KI-Crawlern. Kostenloser AI-Readiness- und GEO-Check.'],
  fr: ['Beacon — les IA lisent-elles votre site ?',
    'Vérifiez robots.txt, llms.txt et JSON-LD avec un fetch de 5 crawlers IA. Test gratuit de lisibilité IA et GEO pour votre site.'],
  es: ['Beacon — ¿las IA leen tu sitio?',
    'Revisa robots.txt, llms.txt y JSON-LD con un fetch en vivo de 5 rastreadores de IA. Comprobador gratuito de AI-readiness y GEO.'],
  pt: ['Beacon — as IA leem o teu site?',
    'Verifica robots.txt, llms.txt e dados JSON-LD com um fetch de 5 crawlers de IA. Verificador gratuito de AI-readiness e GEO.'],
};
// Etichetta del link alla cookie policy nel footer (Server Component, fuori dai
// dizionari client): stessi valori della voce 'Cookie policy' di translations/.
const COOKIE_LABEL = { it: 'Cookie policy', en: 'Cookie policy', de: 'Cookie-Richtlinie',
  fr: 'Politique de cookies', es: 'Política de cookies', pt: 'Política de cookies' };
// Title e description propri di una rotta. Senza, ogni pagina di una lingua ha lo
// stesso title della home e Google la tratta come quasi duplicata (GSC 02.12.2026:
// «Rilevata, ma attualmente non indicizzata»). Le rotte assenti usano META.
const META_PATH = {
  '/cookie': {
    it: ['Cookie policy · Beacon',
      'Cosa salva Beacon nel tuo browser: poche voci tecniche e, solo con il tuo consenso, i cookie di Google Analytics 4.'],
    en: ['Cookie policy · Beacon',
      'What Beacon stores in your browser: a few technical entries and, only with your consent, Google Analytics 4 cookies.'],
    de: ['Cookie-Richtlinie · Beacon',
      'Was Beacon in deinem Browser speichert: wenige technische Einträge und, nur mit deiner Einwilligung, Cookies von Google Analytics 4.'],
    fr: ['Politique de cookies · Beacon',
      'Ce que Beacon enregistre dans ton navigateur : quelques éléments techniques et, seulement avec ton consentement, les cookies de Google Analytics 4.'],
    es: ['Política de cookies · Beacon',
      'Qué guarda Beacon en tu navegador: unas pocas entradas técnicas y, solo con tu consentimiento, las cookies de Google Analytics 4.'],
    pt: ['Política de cookies · Beacon',
      'O que o Beacon guarda no teu navegador: poucas entradas técnicas e, só com o teu consentimento, os cookies do Google Analytics 4.'],
  },
  '/aiact': {
    it: ['Il tuo sito è pronto per l’AI Act? Verifica gratuita · Beacon',
      'Obblighi dell’AI Act per aziende e PMI: chatbot, contenuti generati, scadenze dal 2 agosto 2026. Dieci domande e una scansione del sito, gratis.'],
    en: ['Is your website ready for the AI Act? Free check · Beacon',
      'AI Act obligations for companies and SMEs: chatbots, generated content, deadlines from 2 August 2026. Ten questions and a site scan, free.'],
    de: ['Ist deine Website bereit für den AI Act? Kostenloser Check · Beacon',
      'Pflichten aus dem AI Act für Unternehmen und KMU: Chatbots, generierte Inhalte, Fristen ab 2. August 2026. Zehn Fragen und ein Website-Scan, kostenlos.'],
    fr: ['Ton site est-il prêt pour l’AI Act ? Vérification gratuite · Beacon',
      'Obligations de l’AI Act pour les entreprises et PME : chatbots, contenus générés, échéances dès le 2 août 2026. Dix questions et un scan du site, gratuit.'],
    es: ['¿Tu sitio está listo para la Ley de IA? Verificación gratuita · Beacon',
      'Obligaciones de la Ley de IA para empresas y pymes: chatbots, contenido generado, plazos desde el 2 de agosto de 2026. Diez preguntas y un escaneo, gratis.'],
    pt: ['O teu site está pronto para o AI Act? Verificação gratuita · Beacon',
      'Obrigações do AI Act para empresas e PME: chatbots, conteúdos gerados, prazos a partir de 2 de agosto de 2026. Dez perguntas e uma análise do site, grátis.'],
  },
  '/a11y': {
    it: ['Il tuo sito è accessibile? Test WCAG 2.2 gratuito · Beacon',
      'Test di accessibilità gratuito su WCAG 2.2 e European Accessibility Act: controlli sull’HTML, analisi con axe-core e bozza della dichiarazione di accessibilità.'],
    en: ['Is your site accessible? Free WCAG 2.2 test · Beacon',
      'Free accessibility test against WCAG 2.2 and the European Accessibility Act: HTML checks, axe-core analysis and a draft accessibility statement.'],
    de: ['Ist deine Website barrierefrei? Kostenloser WCAG 2.2 Test · Beacon',
      'Kostenloser Barrierefreiheitstest nach WCAG 2.2 und European Accessibility Act: HTML-Prüfungen, axe-core und Entwurf der Erklärung zur Barrierefreiheit.'],
    fr: ['Ton site est-il accessible ? Test WCAG 2.2 gratuit · Beacon',
      'Test d’accessibilité gratuit selon les WCAG 2.2 et l’European Accessibility Act : contrôles du HTML, axe-core et brouillon de déclaration d’accessibilité.'],
    es: ['¿Tu sitio es accesible? Test WCAG 2.2 gratuito · Beacon',
      'Test de accesibilidad gratis según WCAG 2.2 y European Accessibility Act: controles del HTML, axe-core y borrador de la declaración de accesibilidad.'],
    pt: ['O teu site é acessível? Teste WCAG 2.2 grátis · Beacon',
      'Teste de acessibilidade grátis segundo WCAG 2.2 e European Accessibility Act: verificações do HTML, axe-core e rascunho da declaração de acessibilidade.'],
  },
  '/perf': {
    it: ['Quanto è veloce il tuo sito? Test Core Web Vitals · Beacon',
      'Punteggio Lighthouse e Core Web Vitals da PageSpeed Insights, mobile e desktop, con dati reali degli utenti se disponibili. Gratis, con cosa migliorare.'],
    en: ['How fast is your site? Core Web Vitals test · Beacon',
      'Lighthouse score and Core Web Vitals from Google PageSpeed Insights, on mobile and desktop, with real-user data when available. Free, with what to improve.'],
    de: ['Wie schnell ist deine Website? Test der Core Web Vitals · Beacon',
      'Lighthouse-Score und Core Web Vitals aus PageSpeed Insights, mobil und Desktop, mit echten Nutzerdaten, wenn vorhanden. Kostenlos, mit konkreten Tipps.'],
    fr: ['À quel point ton site est-il rapide ? Test Core Web Vitals · Beacon',
      'Score Lighthouse et Core Web Vitals via PageSpeed Insights, mobile et ordinateur, données réelles si disponibles. Gratuit, avec les points à améliorer.'],
    es: ['¿Cómo de rápido es tu sitio? Test de Core Web Vitals · Beacon',
      'Puntuación de Lighthouse y Core Web Vitals de PageSpeed Insights, móvil y escritorio, con datos reales de usuarios si los hay. Gratis, con qué mejorar.'],
    pt: ['Quão rápido é o teu site? Teste Core Web Vitals · Beacon',
      'Pontuação Lighthouse e Core Web Vitals do PageSpeed Insights, mobile e desktop, com dados reais de utilizadores se existirem. Grátis, com o que melhorar.'],
  },
  '/report': {
    it: ['Report completo del sito: AI, accessibilità, velocità · Beacon',
      'Leggibilità per le AI (GEO), accessibilità WCAG 2.2 e Core Web Vitals in una sola scansione gratuita, con un report pronto da consegnare al cliente.'],
    en: ['Full website report: AI, accessibility, speed · Beacon',
      'AI readability (GEO), WCAG 2.2 accessibility and Core Web Vitals in one free scan, with a report ready to hand to your client.'],
    de: ['Kompletter Website-Report: KI, Barrierefreiheit, Tempo · Beacon',
      'KI-Lesbarkeit (GEO), Barrierefreiheit nach WCAG 2.2 und Core Web Vitals in einem kostenlosen Scan, mit einem Report, den du direkt an Kunden übergeben kannst.'],
    fr: ['Rapport complet du site : IA, accessibilité, vitesse · Beacon',
      'Lisibilité pour les IA (GEO), accessibilité WCAG 2.2 et Core Web Vitals en un seul scan gratuit, avec un rapport prêt à remettre à ton client.'],
    es: ['Informe completo del sitio: IA, accesibilidad, velocidad · Beacon',
      'Legibilidad para las IA (GEO), accesibilidad WCAG 2.2 y Core Web Vitals en un solo escaneo gratuito, con un informe listo para entregar a tu cliente.'],
    pt: ['Relatório completo do site: IA, acessibilidade, velocidade · Beacon',
      'Legibilidade para as IA (GEO), acessibilidade WCAG 2.2 e Core Web Vitals numa só análise grátis, com um relatório pronto a entregar ao teu cliente.'],
  },
};
const OG_LOCALE = { it: 'it_IT', en: 'en_GB', de: 'de_DE', fr: 'fr_FR', es: 'es_ES', pt: 'pt_PT' };

// Lingua e percorso arrivano da middleware.js. Fallback all'italiano: in `next dev`
// su una rotta non coperta dal matcher gli header non ci sono.
function ctx() {
  const h = headers();
  const lang = h.get('x-beacon-lang') || 'it';
  return { lang: META[lang] ? lang : 'it', path: h.get('x-beacon-path') || '/' };
}

// metadataBase serve a Next per risolvere gli URL relativi di canonical e og:image.
// Senza, `alternates.canonical: '/'` non produce nessun tag.
export async function generateMetadata() {
  const { lang, path } = ctx();
  const [title, description] = META_PATH[path]?.[lang] || META[lang];
  // hreflang reciproco: ogni variante elenca tutte le altre, x-default sull'italiano.
  const languages = Object.fromEntries(LOCALES.map((l) => [l, langPath(l, path)]));
  languages['x-default'] = langPath('it', path);

  return {
    metadataBase: new URL(SITE),
    title,
    description,
    alternates: { canonical: langPath(lang, path), languages },
    openGraph: {
      type: 'website',
      url: SITE + langPath(lang, path),
      siteName: 'Beacon',
      title,
      description,
      locale: OG_LOCALE[lang],
      // Nessun `images` qui: lo fornisce app/opengraph-image.jsx (convenzione file di
      // Next, che popola anche twitter:image). Dichiararlo due volte crea ambiguità.
    },
    twitter: { card: 'summary_large_image', title, description },
    robots: { index: true, follow: true },
  };
}

// JSON-LD: WebSite + Organization descrivono il sito e chi lo pubblica.
// SoftwareApplication descrive il prodotto: è il nodo che i motori generativi
// citano quando qualcuno chiede «uno strumento per…».
const softwareApplication = {
  // WebApplication (sottotipo di SoftwareApplication): browserRequirements esiste solo
  // su questo tipo, su SoftwareApplication è un errore di convalida schema.org.
  '@type': 'WebApplication',
  name: 'Beacon',
  description:
    'Suite di audit web gratuita e self-hosted: AI-readiness (GEO), accessibilità WCAG 2.2, ' +
    'performance Core Web Vitals e perimetro AI Act in un unico report. Motore Node a zero dipendenze.',
  // WebApplication: il pubblico che ci arriva usa la UI nel browser. La CLI esiste
  // ma è il canale secondario, e un nodo solo non può dichiarare due categorie.
  applicationCategory: 'WebApplication',
  operatingSystem: 'Any',
  browserRequirements: 'Richiede JavaScript',
  // Omettere offers non dice «gratis», dice «prezzo ignoto»: un motore generativo
  // non può escludere un paywall. price '0' lo dichiara in modo esplicito.
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  license: 'https://opensource.org/licenses/MIT',
  // codeRepository vale solo su SoftwareSourceCode: il repo si dichiara come sorgente.
  isBasedOn: { '@type': 'SoftwareSourceCode', codeRepository: 'https://github.com/LRimes90/beacon-geo' },
  inLanguage: ['it', 'en', 'fr', 'de', 'es', 'pt'],
  // Solo i 4 audit che il tool esegue davvero. Il monitoraggio delle citazioni AI
  // reali è fuori scope per scelta: dichiararlo qui sarebbe una promessa falsa.
  featureList: [
    'Audit GEO / AI-readiness: accesso dei crawler AI, file agentici, dati strutturati, leggibilità',
    'Audit di accessibilità WCAG 2.2 basato su axe-core',
    'Audit di performance con Core Web Vitals via PageSpeed Insights',
    'Verifica del perimetro di applicabilità del regolamento UE 2024/1689 (AI Act)',
  ],
  author: { '@id': `${SITE}/#org` },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#website`,
      url: SITE,
      name: 'Beacon',
      description: DESC,
      inLanguage: 'it-IT',
      publisher: { '@id': `${SITE}/#org` },
    },
    {
      '@type': 'Organization',
      '@id': `${SITE}/#org`,
      name: 'Luca Rimediotti',
      url: 'https://lucarimediotti.com/',
      sameAs: ['https://github.com/LRimes90'],
    },
    { '@id': `${SITE}/#app`, url: SITE, ...softwareApplication },
  ],
};

export default function RootLayout({ children }) {
  const { lang } = ctx();
  return (
    <html lang={lang}>
      {/* JSON-LD nel body, non in un <head> manuale: la doc Next sconsiglia di
          scrivere <head> a mano in App Router (interferisce con i metadata). */}
      <body>
        {/* rel="license" non ha un campo nella Metadata API di Next 14: si dichiara qui.
            È il segnale che cerca il check "licenza contenuti" di Beacon stesso. */}
        <link rel="license" href="https://opensource.org/licenses/MIT" />
        <script type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <LangProvider initialLang={lang}>{children}<BackToTop /><Consent /></LangProvider>
        {/* Footer fuori da LangProvider di proposito: contiene solo nomi propri e
            percorsi di file, quindi non ha nulla da tradurre e resta un Server Component.
            Unica eccezione la cookie policy: etichetta da COOKIE_LABEL, lingua da ctx(). */}
        <footer className="site-foot scura">
          <p>Beacon · <a href="https://github.com/LRimes90/beacon-geo">GitHub</a> · MIT ·{' '}
            <a href="https://lucarimediotti.com/">Luca Rimediotti</a></p>
          <p><a href="/llms.txt">llms.txt</a> · <a href="/skill.md">skill.md</a> ·{' '}
            <a href="/sitemap.xml">sitemap.xml</a> · <a href="/robots.txt">robots.txt</a> ·{' '}
            {/* Riapre il banner del consenso: il listener è in consent.jsx. */}
            <a href={langPath(lang, '/cookie')}>{COOKIE_LABEL[lang]}</a> ·{' '}
            <button type="button" data-consent-open>Cookie</button></p>
        </footer>
      </body>
    </html>
  );
}
