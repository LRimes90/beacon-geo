// Logo di Beacon: il faro con la lanterna accesa e i due fasci di luce.
// Un solo disegno per barra, piè di pagina e anteprima social; app/icon.svg ne è la copia statica.
// Colori passati dalle props perché satori (opengraph-image) non legge le variabili CSS.
export default function Marchio({ altezza = 32, rosso = '#d8121d', luce = '#ffcf6b', chiaro = 'currentColor' }) {
  return (
    <svg viewBox="-72 0 444 402" width={Math.round(altezza * 444 / 402)} height={altezza} aria-hidden="true">
      <path fill={rosso} d="M150 0L216 62H84ZM94 218H206L213 270H87ZM76 346H224L232 402H68Z" />
      <path fill={luce} d="M100 80H200V146H100ZM222 88L372 44V182L222 138ZM78 88L-72 44V182L78 138Z" />
      <path fill={chiaro} d="M78 164H222V200H78ZM85 286H215L222 330H78Z" />
    </svg>
  );
}
