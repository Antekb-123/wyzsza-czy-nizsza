import { useEffect, useState } from 'react'
import { malyRuch } from '../efekty/ruch'
import type { Kategoria } from '../gra/kategorie'

const NAJKROCEJ = 450
const NAJDLUZEJ = 1200

/** Mała liczba nabija się szybko, duża wolniej, ale nigdy dłużej niż 1,2 s. */
function czasOdliczania(cel: number, [min, max]: [number, number]): number {
  // Skala logarytmiczna: inaczej prawie wszystko przy Bugatti wyglądałoby na „małe”.
  const ulamek = Math.log(cel / min) / Math.log(max / min)
  return NAJKROCEJ + (NAJDLUZEJ - NAJKROCEJ) * Math.min(Math.max(ulamek, 0), 1)
}

type Props = { cel: number; kategoria: Kategoria; szybko: boolean; opoznienie: number; onKoniec: () => void }

/** Liczba, która „nabija się” do celu i zwalnia pod koniec. Rusza po `opoznienie` milisekund, a do tej pory widać znak zapytania. */
export function Licznik({ cel, kategoria, szybko, opoznienie, onKoniec }: Props) {
  const start = kategoria.licznikOd ?? 0
  const [liczba, setLiczba] = useState<number | null>(null)

  useEffect(() => {
    const czas = malyRuch() ? 0 : szybko ? 300 : czasOdliczania(cel, kategoria.zakres)
    const poczatek = performance.now() + opoznienie
    let klatka = 0
    const tik = (teraz: number) => {
      if (teraz < poczatek) return void (klatka = requestAnimationFrame(tik))
      const postep = Math.min(Math.max(teraz - poczatek, 0) / czas, 1)
      setLiczba(start + (cel - start) * (1 - (1 - postep) ** 3))
      if (postep < 1) klatka = requestAnimationFrame(tik)
    }
    if (czas > 0) klatka = requestAnimationFrame(tik)
    // Osobny zegar, bo klatki animacji stają, gdy karta przeglądarki jest w tle.
    const zegar = setTimeout(onKoniec, opoznienie + czas)
    return () => {
      cancelAnimationFrame(klatka)
      clearTimeout(zegar)
    }
  }, [cel, start, kategoria, szybko, opoznienie, onKoniec])

  if (liczba === null) return '?'
  return kategoria.formatuj(kategoria.licznikOd ? Math.round(liczba) : liczba)
}
