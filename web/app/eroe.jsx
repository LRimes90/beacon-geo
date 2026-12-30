'use client';
// Prima schermata di ogni pagina: testo e modulo a sinistra, disco e oggetto 3D a destra,
// nella stessa posizione ovunque. Il fascio esce solo dal faro (home).
import { useEffect, useRef } from 'react';

const ANELLI = [108, 114, 120, 126, 132, 138, 144, 150, 156, 162];

export default function Eroe({ img, piccola, nome, children }) {
  return (
    <div className={`eroe scura ${nome}`}>
      <div className="testo">{children}</div>
      {/* Decorativo: alt vuoto, il contenuto è tutto nel testo. */}
      <div className="simbolo" aria-hidden="true">
        <span className="disco">
          {/* Anelli attorno al disco: stessa geometria di lucarimediotti.com (raggio del disco = 100) */}
          <svg viewBox="-168 -168 336 336">{ANELLI.map((r) => <circle key={r} r={r} />)}</svg>
        </span>
        {nome === 'faro' && <span className="luce"><i /><i /></span>}
        <img src={img.src} srcSet={`${piccola.src} ${piccola.width}w, ${img.src} ${img.width}w`}
          sizes="(max-width:900px) 84vw, 48vw" width={img.width} height={img.height} alt="" fetchPriority="high" />
      </div>
    </div>
  );
}

// L'eroe riempie lo schermo: quando il risultato arriva, la pagina ci scorre sopra.
export function Esito({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    const fermo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ref.current.scrollIntoView({ behavior: fermo ? 'auto' : 'smooth', block: 'start' });
  }, []);
  return <section className="result" ref={ref}>{children}</section>;
}
