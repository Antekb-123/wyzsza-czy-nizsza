import { useEffect, useState } from 'react'
import type { Kategoria } from '../gra/kategorie'
import { malyRuch } from './ruch'

const CZAS = 1400

type Props = { cel: number; kategoria: Kategoria; onKoniec: () => void }

/** Liczba, która „nabija się” do celu i zwalnia pod koniec. */
export function Licznik({ cel, kategoria, onKoniec }: Props) {
  const start = kategoria.licznikOd ?? 0
  const [liczba, setLiczba] = useState(start)

  useEffect(() => {
    const czas = malyRuch() ? 0 : CZAS
    const poczatek = performance.now()
    let klatka = 0
    const tik = (teraz: number) => {
      const postep = Math.min(Math.max(teraz - poczatek, 0) / CZAS, 1)
      setLiczba(start + (cel - start) * (1 - (1 - postep) ** 3))
      klatka = requestAnimationFrame(tik)
    }
    if (czas > 0) klatka = requestAnimationFrame(tik)
    // Osobny zegar, bo klatki animacji stają, gdy karta przeglądarki jest w tle.
    const zegar = setTimeout(onKoniec, czas)
    return () => {
      cancelAnimationFrame(klatka)
      clearTimeout(zegar)
    }
  }, [cel, start, onKoniec])

  return kategoria.formatuj(kategoria.licznikOd ? Math.round(liczba) : liczba)
}
