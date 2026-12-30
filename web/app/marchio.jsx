// Logo di Beacon: la B con l'asta rossa e le curve del monogramma LR, e la lanterna accesa.
// Un solo disegno per barra, piè di pagina e anteprima social; app/icon.svg ne è la copia statica.
// Colori passati dalle props perché satori (opengraph-image) non legge le variabili CSS.
export default function Marchio({ altezza = 32, rosso = '#d8121d', luce = '#ffcf6b', lettera = 'currentColor' }) {
  return (
    <svg viewBox="0 0 366 402" width={Math.round(altezza * 366 / 402)} height={altezza} aria-hidden="true">
      <path fill={rosso} d="M0 0H84V402H0Z" />
      <path fill={lettera} d="M103 0H258Q310 4 336 55V128Q330 172 294 197Q346 216 366 264V336Q342 398 288 402H103V335H262Q278 329 284 314V268Q276 244 250 234H103V167H232Q248 161 254 146V92Q245 74 225 67H103Z" />
      <path fill={luce} d="M103 86H218Q231 91 235 101V137Q231 145 222 148H103Z" />
    </svg>
  );
}
