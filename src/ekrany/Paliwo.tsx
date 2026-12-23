import { useEffect, useEffectEvent, useState } from 'react'
import { dzwiek, wibruj } from '../efekty/dzwiek'
import { KONCOWKA } from '../gra/limit'
import { T } from '../teksty'
import { Wyswietlacz } from './Wyswietlacz'

type Props = {
  od: number | null // kiedy ruszył czas; null = karta jeszcze wjeżdża
  stop: number | null // kiedy stanął (odpowiedź albo pauza)
  limit: number
  onKoniec: () => void
}

/** Wskaźnik paliwa: opróżnia się, dopóki gracz nie odpowie. Liczy od stałej chwili, więc nie spóźnia się w tle. */
export function Paliwo({ od, stop, limit, onKoniec }: Props) {
  const [teraz, setTeraz] = useState(() => Date.now())
  const biegnie = od !== null && stop === null
  const zostalo = od === null ? limit : Math.min(limit, Math.max(0, od + limit - (stop ?? Math.max(teraz, od))))
  const sekundy = Math.ceil(zostalo / 1000)
  const malo = zostalo <= KONCOWKA
  const pusto = biegnie && zostalo === 0

  useEffect(() => {
    if (!biegnie) return
    const zegar = setInterval(() => setTeraz(Date.now()), 100)
    return () => clearInterval(zegar)
  }, [biegnie])

  const zakoncz = useEffectEvent(onKoniec)
  useEffect(() => {
    if (pusto) zakoncz()
  }, [pusto])

  const tyka = biegnie && malo && sekundy > 0
  useEffect(() => {
    if (!tyka || document.hidden) return
    dzwiek.tik()
    if (sekundy === 1) wibruj(60)
  }, [tyka, sekundy])

  return (
    <div role="timer" aria-label={T.limit.zostalo(sekundy)} className={`paliwo ${malo ? 'paliwo-malo' : ''} ${tyka ? 'paliwo-tyka' : ''}`}>
      <svg viewBox="0 0 11 11" aria-hidden="true" fill="currentColor" shapeRendering="crispEdges">
        <path d="M1 0h6v4h1v1h1V3H8V1h1v1h1v1h1v6h-1v1H8V9H8V6H7v4h1v1H0v-1h1zM2 1v3h4V1z" fillRule="evenodd" />
      </svg>
      <div className="paliwo-bak">
        <div style={{ clipPath: `inset(0 ${100 - (100 * zostalo) / limit}% 0 0)` }} />
      </div>
      <Wyswietlacz liczba={sekundy} miejsca={2} />
    </div>
  )
}
