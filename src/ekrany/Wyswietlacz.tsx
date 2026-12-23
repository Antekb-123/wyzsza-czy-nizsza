// Które kreski świecą przy każdej cyfrze (a = góra, dalej zgodnie z zegarem, g = środek).
const KRESKI = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg']
const KSZTALTY = {
  a: 'M2 0h8l-2 2H4z',
  b: 'M10 1v8L8 8V3z',
  c: 'M10 11v8l-2-2v-5z',
  d: 'M2 20h8l-2-2H4z',
  e: 'M2 11v8l2-2v-5z',
  f: 'M2 1v8l2-1V3z',
  g: 'M3 10l1-1h4l1 1-1 1H4z',
}

/** Liczba na cyfrowym wyświetlaczu, jak na tablicy wyników. */
export function Wyswietlacz({ liczba, miejsca = 3, className = '' }: { liczba: number; miejsca?: number; className?: string }) {
  const cyfry = [...String(liczba).padStart(miejsca, ' ')]
  return (
    <span className={`led ${className}`}>
      <span className="sr-only">{liczba}</span>
      {cyfry.map((cyfra, i) => (
        <svg key={i} viewBox="1 -.5 10 21" aria-hidden="true">
          {Object.entries(KSZTALTY).map(([kreska, d]) => (
            <path key={kreska} d={d} className={cyfra !== ' ' && KRESKI[Number(cyfra)].includes(kreska) ? 'led-swieci' : 'led-zgaszona'} />
          ))}
        </svg>
      ))}
    </span>
  )
}

const ILE_KRESEK = 13

/** Obrotomierz: wskazówka rośnie z punktami i przy rekordzie wchodzi na czerwone pole. */
export function Obrotomierz({ postep }: { postep: number }) {
  const obrot = Math.min(postep, 1.08) * 180 - 90
  return (
    <svg viewBox="0 0 74 44" aria-hidden="true" className="obrotomierz">
      {Array.from({ length: ILE_KRESEK }, (_, i) => {
        const ulamek = i / (ILE_KRESEK - 1)
        const kat = Math.PI * (1 + ulamek)
        const [x, y] = [Math.cos(kat), Math.sin(kat)]
        const kolor = i > 9 ? '#ff4d6d' : i > 6 ? '#ffb02e' : '#35e0ff'
        return <path key={i} d={`M${37 + x * 26} ${39 + y * 26}L${37 + x * 35} ${39 + y * 35}`} stroke={kolor} strokeWidth="4" opacity={ulamek <= postep ? 1 : 0.28} />
      })}
      <path d="M37 41V13" stroke="#ff4fa3" strokeWidth="3" className="obrotomierz-wskazowka" style={{ rotate: `${obrot}deg` }} />
      <path d="M34 36h6v6h-6z" fill="#fff" />
    </svg>
  )
}
