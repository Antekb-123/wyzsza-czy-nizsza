import { PACZKI } from '../dane/paczki'
import { ILE_PAR } from './dzien'
import { KATEGORIE } from './kategorie'
import { czytajRekord } from './rekord'
import { czytajStatystyki, type Statystyki, zmienStatystyki } from './statystyki'

const AUTA = PACZKI.flatMap((p) => p.auta)
const TRYBY = ['mix', ...KATEGORIE.map((k) => k.id)]

const najlepszy = (tryby: string[]) => Math.max(...tryby.map(czytajRekord))
const naCzas = TRYBY.map((id) => `czas:${id}`)
const pomylkiPrzy = (s: Statystyki, marka: string) =>
  AUTA.filter((a) => a.marka === marka).reduce((suma, a) => suma + (s.pomylki[a.id] ?? 0), 0)

export type Odznaka = {
  id: string
  ikona: string
  nazwa: string
  opis: string
  cel: number
  ile: (s: Statystyki) => number // odznaka wpada, gdy ile >= cel
}

const punktowa = (id: string, ikona: string, nazwa: string, cel: number): Odznaka => ({
  id,
  ikona,
  nazwa,
  opis: `Zdobądź ${cel} pkt w jednej grze`,
  cel,
  ile: () => najlepszy([...TRYBY, ...naCzas, 'dzien']),
})

// Nowe osiągnięcie = nowy wpis tutaj. Nie zmieniaj id, bo po nim gra pamięta, co zdobyto.
export const ODZNAKI: Odznaka[] = [
  { id: 'pierwsza-krew', ikona: '🩸', nazwa: 'Pierwsza krew', opis: 'Zagraj pierwszą grę', cel: 1, ile: (s) => s.gry },
  punktowa('mechanik', '🔧', 'Mechanik', 10),
  punktowa('inzynier', '📐', 'Inżynier', 25),
  punktowa('legenda', '🏆', 'Legenda', 50),
  { id: 'tydzien', ikona: '🛣️', nazwa: 'Tydzień w trasie', opis: 'Graj w wyzwanie dnia 7 dni z rzędu', cel: 7, ile: (s) => s.najdluzszaSeria },
  { id: 'bez-jokerow', ikona: '🃏', nazwa: 'Bez jokerów', opis: 'Zdobądź 20 pkt, zanim zużyjesz pierwszego jokera', cel: 20, ile: (s) => s.bezJokera },
  { id: 'kolekcjoner', ikona: '🗝️', nazwa: 'Kolekcjoner', opis: 'Spotkaj każde auto z bazy', cel: AUTA.length, ile: (s) => ileSpotkanych(s) },
  { id: 'bezwypadkowy', ikona: '✨', nazwa: 'Bezwypadkowy', opis: `Zrób ${ILE_PAR}/${ILE_PAR} w wyzwaniu dnia`, cel: ILE_PAR, ile: () => czytajRekord('dzien') },
  { id: 'mandat', ikona: '🚨', nazwa: 'Mandat za prędkość', opis: 'Zdobądź 20 pkt w trybie Na czas', cel: 20, ile: () => najlepszy(naCzas) },
  { id: 'przebieg', ikona: '🧭', nazwa: 'Duży przebieg', opis: 'Odpowiedz dobrze 1000 razy', cel: 1000, ile: (s) => s.dobre },
  { id: 'zalany-silnik', ikona: '💦', nazwa: 'Zalany silnik', opis: 'Skończ grę z wynikiem 0 pkt', cel: 1, ile: (s) => s.gryNaZero },
  { id: 'maluch', ikona: '🤏', nazwa: 'Mały, ale wredny', opis: 'Pomyl się przy Fiacie 126', cel: 1, ile: (s) => s.pomylki['fiat-126'] ?? 0 },
  { id: 'kierunkowskaz', ikona: '↪️', nazwa: 'Bez kierunkowskazu', opis: 'Pomyl się 5 razy przy autach BMW', cel: 5, ile: (s) => pomylkiPrzy(s, 'BMW') },
  { id: 'warsztat', ikona: '🛠️', nazwa: 'Stały klient warsztatu', opis: 'Pomyl się 100 razy', cel: 100, ile: (s) => s.odpowiedzi - s.dobre },
  { id: 'nocna-zmiana', ikona: '🌙', nazwa: 'Nocna zmiana', opis: 'Skończ grę między północą a 4 rano', cel: 1, ile: (s) => s.gryNocne },
]

export const ILE_AUT = AUTA.length

/** Liczy tylko auta, które nadal są w bazie. */
export const ileSpotkanych = (s: Statystyki) => AUTA.filter((a) => s.widziane.includes(a.id)).length

/** Auto z największą liczbą pomyłek albo null, gdy ich nie było. */
export function najtrudniejszeAuto(s: Statystyki) {
  const [auto] = AUTA.filter((a) => s.pomylki[a.id]).sort((a, b) => s.pomylki[b.id] - s.pomylki[a.id])
  return auto ? { nazwa: `${auto.marka} ${auto.model}`, ile: s.pomylki[auto.id] } : null
}

/** Zapisuje i zwraca osiągnięcia zdobyte od ostatniego sprawdzenia. */
export function odblokujNowe(): Odznaka[] {
  const s = czytajStatystyki()
  const nowe = ODZNAKI.filter((o) => !s.odznaki.includes(o.id) && o.ile(s) >= o.cel)
  if (nowe.length > 0) zmienStatystyki(() => ({ odznaki: [...s.odznaki, ...nowe.map((o) => o.id)] }))
  return nowe
}
