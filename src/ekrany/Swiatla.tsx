type Props = { stan: 'zgaszone' | 'start' | 'dobrze' | 'zle'; krok: number } // krok = co ile milisekund zapala się następne światło

/** Światła startowe: żółte, żółte, zielone. Po pudle, jak przy falstarcie, zostaje czerwone. */
export function Swiatla({ stan, krok }: Props) {
  return (
    <div aria-hidden="true" className={`swiatla swiatla-${stan}`}>
      {[0, 1, 2].map((i) => (
        <i key={i} style={{ animationDelay: `${i * krok}ms` }} />
      ))}
    </div>
  )
}
