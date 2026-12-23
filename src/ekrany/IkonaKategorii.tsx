import type { Kategoria } from '../gra/kategorie'

export function IkonaKategorii({ kategoria, className }: { kategoria: Kategoria; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor" fillRule="evenodd">
      <path d={kategoria.ikona} />
    </svg>
  )
}
