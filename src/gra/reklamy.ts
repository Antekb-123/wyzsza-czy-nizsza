// Reklamy i zgoda na cookies. Na razie są tylko puste miejsca, bez żadnego dostawcy.
// Dopóki "wlaczone" w reklamy.json to false, miejsca widać tylko w trybie testowym.
import ustawienia from '../dane/reklamy.json'
import { teraz } from './czas'
import { czytajJson, usun, zapisz } from './pamiec'
import { czyTest, czytajKod } from './sprzedaz'

/** Czy ten gracz w ogóle ma reklamy. Wersja „Bez limitu” nie ma ani reklam, ani pytania o cookies. */
export const czyReklamy = () => (ustawienia.wlaczone || czyTest()) && czytajKod() === null

export type Zgoda = { wersja: number; personalizowane: boolean; kiedy: number }

const WERSJA = 1 // podnieś, gdy zmieni się dostawca albo cel, wtedy gra zapyta wszystkich od nowa
const WAZNA = 365 * 86_400_000 // po roku pytamy jeszcze raz

/** Decyzja gracza albo null, gdy jeszcze jej nie ma. Przy null nie wolno załadować żadnej reklamy. */
export function czytajZgode(): Zgoda | null {
  const z = czytajJson<Zgoda>('zgoda')
  return z?.wersja === WERSJA && typeof z.personalizowane === 'boolean' && teraz() - z.kiedy < WAZNA ? z : null
}

export const zapiszZgode = (personalizowane: boolean) => zapisz('zgoda', JSON.stringify({ wersja: WERSJA, personalizowane, kiedy: teraz() } satisfies Zgoda))
export const usunZgode = () => usun('zgoda')
