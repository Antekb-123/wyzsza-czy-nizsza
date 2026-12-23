// Zakryte auta w garażu: pikselowy zarys boku, inny dla każdego rodzaju auta. Rysunek 32×12.
const SYLWETKI: Record<string, string> = {
  klasyk: 'M10 0h10v1h2v2h1v1h5v1h2v4h-2v2h-1v1h-3v-1h-1V9H12v2h-1v1H8v-1H7V9H2V5h1V4h5V2h1V1h1z',
  popularne: 'M8 0h13v1h2v2h2v1h4v1h1v4h-2v2h-1v1h-3v-1h-1V9H11v2h-1v1H7v-1H6V9H4V3h1V2h2V1h1z',
  elektryk: 'M9 0h12v1h3v1h2v2h3v1h1v4h-2v2h-1v1h-3v-1h-1V9H11v2h-1v1H7v-1H6V9H3V4h1V2h2V1h3z',
  sportowe: 'M12 1h8v1h3v1h2v1h4v1h2v4h-3v2h-1v1h-3v-1h-1V9H11v2h-1v1H7v-1H6V9H2V5h2V4h3V3h2V2h3z',
  supersamochod: 'M12 2h7v1h3v1h3v1h4v1h2v3h-3v2h-1v1h-3v-1h-1V9H10v2H9v1H6v-1H5V9H1V4h4v1h3V4h2V3h2z',
}

export function Sylwetka({ rodzaj, className }: { rodzaj: string; className?: string }) {
  return (
    <svg viewBox="0 0 32 12" aria-hidden="true" className={className} fill="currentColor" shapeRendering="crispEdges">
      <path d={SYLWETKI[rodzaj] ?? SYLWETKI.popularne} />
    </svg>
  )
}
