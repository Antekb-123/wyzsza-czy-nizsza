import { T } from '../teksty'
/** Tytuł gry jako migający neonowy szyld. */
export function Neon() {
  return (
    <h1 className="neon tytul">
      <span className="neon-roz">{T.neon.wyzsza}</span> <span className="neon-cyjan">{T.neon.czyNizsza}</span>
    </h1>
  )
}
