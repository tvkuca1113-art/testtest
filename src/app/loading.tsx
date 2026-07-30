import { loadingLabel } from '@/content/misc'

/**
 * Ladezustand. Bewusst zurückhaltend: eine kurze Textmeldung statt
 * springender Platzhalterblöcke, die zusätzliche Layout-Verschiebung
 * erzeugen würden.
 */
export default function Loading() {
  return (
    <div className="section">
      <div className="container">
        <p className="muted" role="status" aria-live="polite">
          {loadingLabel}
        </p>
      </div>
    </div>
  )
}
