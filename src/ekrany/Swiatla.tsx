import type { ReactNode } from 'react'
import { useTeraz } from '../efekty/zegar'
import { CZYTANIE } from '../gra/limit'

const obudowa = (stan: string, swiatla: ReactNode) => (
  <div aria-hidden="true" className={`swiatla swiatla-${stan}`}>
    {swiatla}
  </div>
)

type Props = { stan: 'zgaszone' | 'start' | 'dobrze' | 'zle'; krok: number } // krok = co ile milisekund zapala się następne światło

/** Światła przy odsłanianiu wyniku: żółte, żółte, zielone. Po pudle, jak przy falstarcie, zostaje czerwone. */
export function Swiatla({ stan, krok }: Props) {
  return obudowa(
    stan,
    [0, 1, 2].map((i) => <i key={i} style={{ animationDelay: `${i * krok}ms` }} />),
  )
}

type PropsCzytania = {
  od: number | null // kiedy zapali się zielone i ruszy czas; null = karta jeszcze wjeżdża
  stop: number | null // pauza
}

/** Czas na przeczytanie pytania: co sekundę czerwone, żółte, a na zielonym rusza czas na odpowiedź. */
export function SwiatlaCzytania({ od, stop }: PropsCzytania) {
  const teraz = useTeraz(od !== null && stop === null)
  const zostalo = od === null ? CZYTANIE : od - (stop ?? teraz)
  const zielone = zostalo <= 0
  const ile = Math.floor(((CZYTANIE - zostalo) / CZYTANIE) * 3) // ile świateł już się zapaliło
  return obudowa(
    'czytanie',
    [0, 1, 2].map((i) => <i key={i} className={(zielone ? i === 2 : i < ile) ? 'swieci' : undefined} />),
  )
}
