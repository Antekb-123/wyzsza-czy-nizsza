import { useEffect, useEffectEvent, useState } from 'react'

type Props = {
  koniec: number // chwila, w której kończy się czas
  calosc: number // ile milisekund to pełny pasek
  onKoniec: () => void
}

/** Pasek i sekundy. Liczy od stałej chwili końca, więc nie spóźnia się nawet w tle. */
export function ZegarGry({ koniec, calosc, onKoniec }: Props) {
  const [teraz, setTeraz] = useState(() => Date.now())
  const zostalo = Math.max(0, koniec - teraz)
  const minal = zostalo === 0
  const malo = zostalo <= 10_000

  useEffect(() => {
    const zegar = setInterval(() => setTeraz(Date.now()), 100)
    return () => clearInterval(zegar)
  }, [])

  const zakoncz = useEffectEvent(onKoniec)
  useEffect(() => {
    if (minal) zakoncz()
  }, [minal])

  return (
    <div role="timer" className="flex min-h-11 items-center gap-3 px-2">
      <div className="h-3 flex-1 overflow-hidden rounded-full bg-powierzchnia">
        <div
          className={`h-full origin-left rounded-full ${malo ? 'bg-zle' : 'bg-akcent'}`}
          style={{ transform: `scaleX(${Math.min(zostalo / calosc, 1)})`, transition: 'transform 100ms linear' }}
        />
      </div>
      <p className={`w-16 text-right text-3xl leading-none font-extrabold tabular-nums ${malo ? 'text-zle' : ''}`}>
        {Math.ceil(zostalo / 1000)} s
      </p>
    </div>
  )
}
