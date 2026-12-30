// app/opengraph-image.jsx — anteprima social 1200x630 generata a build time da next/og.
// Convenzione file di Next: popola sia og:image sia twitter:image, senza asset statici
// (il progetto non ha web/public). Prima l'og:image era icon.svg, che nessun social renderizza.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';           // l'host è Passenger/Node, non edge
export const alt = 'Beacon — le AI leggono il tuo sito?';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Palette da globals.css (--notte, --rosso, --ink, --muted) e disco crema dell'eroe.
const BG = '#151412', ROSSO = '#d8121d', INK = '#f4efe5', MUTED = '#c9c2b4', DISCO = '#f0e6d3';

export default function Image() {
  // Letto qui e non nel modulo: la rotta è statica, quindi Image() gira solo in build. Sul server
  // la cartella app/ non c'è e una lettura all'import darebbe 500. PNG perché satori non legge webp.
  const FARO = `data:image/png;base64,${readFileSync(join(process.cwd(), 'app/img/faro-og.png')).toString('base64')}`;
  return new ImageResponse(
    (
      // Satori richiede display:flex esplicito su ogni box con più figli.
      <div style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
        justifyContent: 'center', padding: '50px 90px', backgroundColor: BG, position: 'relative',
      }}>
        <div style={{ position: 'absolute', top: 65, right: -10, width: 500, height: 500,
                      borderRadius: 500, backgroundColor: DISCO, display: 'flex' }} />
        <img src={FARO} width={640} height={640} style={{ position: 'absolute', top: -5, right: -100 }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 34 }}>
          <div style={{ width: 30, height: 30, backgroundColor: ROSSO, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 13, height: 13, borderRadius: 13, backgroundColor: '#fff', display: 'flex' }} />
          </div>
          <div style={{ fontSize: 40, color: INK, letterSpacing: -1 }}>Beacon</div>
        </div>

        <div style={{ fontSize: 76, color: INK, lineHeight: 1.02, letterSpacing: -3, maxWidth: 620, flexShrink: 0 }}>
          Le AI leggono il tuo sito?
        </div>

        <div style={{ fontSize: 31, color: MUTED, marginTop: 26, maxWidth: 540, lineHeight: 1.35, flexShrink: 0 }}>
          Audit gratuito di AI-readiness, accessibilità WCAG, performance e AI Act.
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 38 }}>
          <div style={{ width: 44, height: 4, backgroundColor: ROSSO, display: 'flex' }} />
          <div style={{ fontSize: 26, color: INK }}>beacon.lucarimediotti.com</div>
        </div>
      </div>
    ),
    size,
  );
}
