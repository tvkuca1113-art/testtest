import type { CSSProperties } from 'react'
import styles from './SignatureField.module.css'

/**
 * Signatur-Interaktion „Von Komplexität zu Klarheit“.
 *
 * Bewusst eine Server-Komponente: Die gesamte Interaktion läuft über CSS mit
 * scroll-getriebener Animation. Es wird kein JavaScript an den Browser
 * ausgeliefert und keine Animationsbibliothek eingebunden.
 *
 * Die Ausgangswerte sind fest hinterlegt (keine Zufallswerte), damit Server-
 * und Client-Darstellung identisch sind und die Komposition reproduzierbar
 * bleibt.
 *
 * Zugänglichkeit: Die Grafik ist rein dekorativ und mit aria-hidden aus dem
 * Zugänglichkeitsbaum entfernt. Die Aussage, die sie illustriert, steht als
 * Text daneben — der Bildschirmleser verliert nichts.
 */

type Frag = {
  /** Breite im Endzustand. */
  w: string
  /** Startversatz und Startdrehung (ungeordneter Zustand). */
  sx: string
  sy: string
  sr: string
  /** Deckkraft im Endzustand. */
  o?: number
  kind?: 'line' | 'block' | 'accent'
}

type Row = {
  frags: Frag[]
  /** Optionales Wort, das in dieser Zeile lesbar wird. */
  word?: { text: string; index: 1 | 2 | 3; accent?: boolean; sx: string; sy: string; sr: string }
}

/**
 * Komposition. Die Zeilen sind unterschiedlich lang und unterschiedlich
 * dicht — kein gleichmäßiges Muster, damit es wie ein Dokument wirkt und
 * nicht wie ein Diagramm.
 */
const rows: Row[] = [
  {
    frags: [
      { w: '22%', sx: '14px', sy: '-9px', sr: '-1.4deg' },
      { w: '38%', sx: '-8px', sy: '6px', sr: '0.9deg', o: 0.6 },
      { w: '14%', sx: '20px', sy: '-4px', sr: '2deg', kind: 'accent' },
    ],
  },
  {
    frags: [
      { w: '54%', sx: '-16px', sy: '8px', sr: '1.1deg' },
      { w: '18%', sx: '10px', sy: '-7px', sr: '-1.8deg', o: 0.5 },
    ],
  },
  {
    frags: [
      { w: '30%', sx: '22px', sy: '-6px', sr: '-0.8deg', o: 0.55 },
      { w: '26%', sx: '-12px', sy: '10px', sr: '1.6deg' },
      { w: '20%', sx: '6px', sy: '-11px', sr: '-2.2deg', o: 0.45 },
    ],
  },
  {
    frags: [{ w: '34%', sx: '-20px', sy: '7px', sr: '1.3deg', kind: 'block' }],
    word: { text: 'verstehen', index: 1, sx: '18px', sy: '-8px', sr: '-1.2deg' },
  },
  {
    frags: [
      { w: '46%', sx: '12px', sy: '9px', sr: '-1.1deg' },
      { w: '22%', sx: '-14px', sy: '-6px', sr: '1.9deg', o: 0.5 },
    ],
  },
  {
    frags: [
      { w: '18%', sx: '-9px', sy: '-10px', sr: '2.1deg', o: 0.6 },
      { w: '28%', sx: '16px', sy: '5px', sr: '-1.5deg' },
      { w: '16%', sx: '-6px', sy: '8px', sr: '0.7deg', kind: 'accent' },
    ],
  },
  {
    frags: [{ w: '28%', sx: '20px', sy: '-9px', sr: '-1.7deg', kind: 'block' }],
    word: { text: 'ordnen', index: 2, sx: '-16px', sy: '10px', sr: '1.4deg' },
  },
  {
    frags: [
      { w: '60%', sx: '-18px', sy: '6px', sr: '0.8deg' },
      { w: '14%', sx: '8px', sy: '-8px', sr: '-2deg', o: 0.5 },
    ],
  },
  {
    frags: [
      { w: '24%', sx: '14px', sy: '10px', sr: '-1.3deg', o: 0.55 },
      { w: '32%', sx: '-10px', sy: '-7px', sr: '1.7deg' },
    ],
  },
  {
    frags: [{ w: '38%', sx: '-22px', sy: '8px', sr: '1.2deg', kind: 'block' }],
    word: { text: 'entscheiden', index: 3, accent: true, sx: '20px', sy: '-11px', sr: '-1.6deg' },
  },
  {
    frags: [
      { w: '42%', sx: '10px', sy: '-6px', sr: '-0.9deg' },
      { w: '20%', sx: '-12px', sy: '9px', sr: '1.5deg', o: 0.5 },
      { w: '12%', sx: '6px', sy: '-9px', sr: '-2.1deg', o: 0.4 },
    ],
  },
  {
    frags: [
      { w: '26%', sx: '-8px', sy: '7px', sr: '1deg', o: 0.6 },
      { w: '48%', sx: '16px', sy: '-5px', sr: '-1.2deg' },
    ],
  },
]

function fragStyle(frag: Frag): CSSProperties {
  return {
    '--w': frag.w,
    '--sx': frag.sx,
    '--sy': frag.sy,
    '--sr': frag.sr,
    '--o': frag.o ?? 0.75,
  } as CSSProperties
}

export function SignatureField({ caption }: { caption?: string }) {
  return (
    <div>
      <div className={styles.field} aria-hidden="true">
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className={styles.row}>
            {row.frags.map((frag, fragIndex) => (
              <span
                key={fragIndex}
                className={[
                  styles.frag,
                  frag.kind === 'accent' ? styles.fragAccent : null,
                  frag.kind === 'block' ? styles.fragBlock : null,
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={fragStyle(frag)}
              />
            ))}
            {row.word ? (
              <span
                className={[
                  styles.word,
                  styles[`word${row.word.index}`],
                  row.word.accent ? styles.wordAccent : null,
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={
                  {
                    '--sx': row.word.sx,
                    '--sy': row.word.sy,
                    '--sr': row.word.sr,
                  } as CSSProperties
                }
              >
                {row.word.text}
              </span>
            ) : null}
          </div>
        ))}
      </div>
      {caption ? <p className={styles.caption}>{caption}</p> : null}
    </div>
  )
}
