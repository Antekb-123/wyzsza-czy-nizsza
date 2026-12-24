// Limit czasu na jedną odpowiedź. Wszystkie liczby są tutaj.
import { czytaj, czytajJson, zapisz } from './pamiec'
import type { Gra } from './zasady'

export const CZYTANIE = 3_000 // na przeczytanie pytania, zanim ruszy czas; wtedy zapalają się światła
export const LIMIT = 10_000
export const NA_PREMIE = 4_000 // od pokazania pary, razem z czytaniem: światła i sekunda po zielonym
const LIMIT_PO_15 = 6_000 // gra bez końca przyspiesza od 15. i od 30. punktu
const LIMIT_PO_30 = 5_000
const ZA_PODPOWIEDZ = 3_000
export const KONCOWKA = 3_000 // od tej chwili licznik jest czerwony i tyka

/** Ile milisekund jest na tę parę. Null = bez limitu. */
export function limitCzasu({ naCzas, rundy, punkty, podpowiedz }: Gra, spokojny: boolean): number | null {
  if (rundy) return LIMIT
  if (naCzas || spokojny) return null
  return (punkty >= 30 ? LIMIT_PO_30 : punkty >= 15 ? LIMIT_PO_15 : LIMIT) + (podpowiedz ? ZA_PODPOWIEDZ : 0)
}

/** „Tryb spokojny” z Profilu: gra bez końca bez limitu, z osobnymi rekordami. */
export const czySpokojny = () => czytaj('spokojny') === '1'
export const ustawSpokojny = (wlaczony: boolean) => zapisz('spokojny', wlaczony ? '1' : '0')

// W Wyścigu dnia pamiętamy, kiedy ruszył (albo ruszy) czas pary. Odświeżenie strony ani wyjście do menu nie dają nowych 10 sekund.
type Start = { nr: number; od: number }
const czytajStarty = () => czytajJson<Record<string, Start>>('start-pary') ?? {}

export function startPary(data: string, nr: number): number | null {
  const s = czytajStarty()[data]
  return s?.nr === nr && Number.isFinite(s.od) ? Math.min(s.od, Date.now() + CZYTANIE) : null
}
export const zapiszStart = (data: string, nr: number, od: number) => zapisz('start-pary', JSON.stringify({ ...czytajStarty(), [data]: { nr, od } }))
