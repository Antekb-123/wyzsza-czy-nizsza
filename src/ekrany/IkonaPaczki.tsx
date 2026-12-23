import type { Paczka } from '../gra/typy'

export function IkonaPaczki({ paczka, className }: { paczka: Paczka; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={className} fill={paczka.kolor} fillRule="evenodd" shapeRendering="crispEdges">
      <path d={paczka.ikona} />
    </svg>
  )
}
