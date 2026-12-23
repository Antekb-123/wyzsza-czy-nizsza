import { AUTA, PACZKI } from '../dane/paczki'
import { ILE_PAR } from './dzien'
import { czytajRekord } from './rekord'
import { czytajStatystyki, type Statystyki, zmienStatystyki } from './statystyki'
import { dostepneTryby } from './tryby'
import { T } from '../teksty'

const TRYBY = PACZKI.flatMap((p) => dostepneTryby(p).map((t) => t.id))

const najlepszy = (tryby: string[]) => Math.max(...tryby.map(czytajRekord))
const spokojne = TRYBY.map((id) => `spokojny:${id}`)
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
  opis: T.odznaki.zdobadzPktWJednej(cel),
  cel,
  ile: () => najlepszy([...TRYBY, ...spokojne, ...naCzas]),
})

// Nowe osiągnięcie = nowy wpis tutaj. Nie zmieniaj id, bo po nim gra pamięta, co zdobyto.
export const ODZNAKI: Odznaka[] = [
  { id: 'pierwsza-krew', ikona: '🩸', nazwa: T.odznaki.pierwszaKrew, opis: T.odznaki.zagrajPierwszaGre, cel: 1, ile: (s) => s.gry },
  punktowa('mechanik', '🔧', T.odznaki.mechanik, 10),
  punktowa('inzynier', '📐', T.odznaki.inzynier, 25),
  punktowa('legenda', '🏆', T.odznaki.legenda, 50),
  { id: 'tydzien', ikona: '🛣️', nazwa: T.odznaki.tydzienWTrasie, opis: T.odznaki.jedzWWysciguDnia, cel: 7, ile: (s) => s.najdluzszaSeria },
  { id: 'bez-jokerow', ikona: '🃏', nazwa: T.odznaki.bezJokerow, opis: T.odznaki.zdobadz20PktZanim, cel: 20, ile: (s) => s.bezJokera },
  { id: 'kolekcjoner', ikona: '🗝️', nazwa: T.odznaki.kolekcjoner, opis: T.odznaki.spotkajKazdeAutoZ, cel: AUTA.length, ile: (s) => ileSpotkanych(s) },
  { id: 'bezwypadkowy', ikona: '✨', nazwa: T.odznaki.bezwypadkowy, opis: T.odznaki.zrobWWysciguDnia(ILE_PAR, ILE_PAR), cel: ILE_PAR, ile: () => czytajRekord('dzien') },
  { id: 'mandat', ikona: '🚨', nazwa: T.odznaki.mandatZaPredkosc, opis: T.odznaki.zdobadz20PktW, cel: 20, ile: () => najlepszy(naCzas) },
  { id: 'przebieg', ikona: '🧭', nazwa: T.odznaki.duzyPrzebieg, opis: T.odznaki.odpowiedzDobrze1000Razy, cel: 1000, ile: (s) => s.dobre },
  { id: 'zalany-silnik', ikona: '💦', nazwa: T.odznaki.zalanySilnik, opis: T.odznaki.skonczGreZWynikiem, cel: 1, ile: (s) => s.gryNaZero },
  { id: 'maluch', ikona: '🤏', nazwa: T.odznaki.malyAleWredny, opis: T.odznaki.pomylSiePrzyFiacie, cel: 1, ile: (s) => s.pomylki['fiat-126'] ?? 0 },
  { id: 'kierunkowskaz', ikona: '↪️', nazwa: T.odznaki.bezKierunkowskazu, opis: T.odznaki.pomylSie5Razy, cel: 5, ile: (s) => pomylkiPrzy(s, 'BMW') },
  { id: 'warsztat', ikona: '🛠️', nazwa: T.odznaki.stalyKlientWarsztatu, opis: T.odznaki.pomylSie100Razy, cel: 100, ile: (s) => s.odpowiedzi - s.dobre },
  { id: 'nocna-zmiana', ikona: '🌙', nazwa: T.odznaki.nocnaZmiana, opis: T.odznaki.skonczGreMiedzyPolnoca, cel: 1, ile: (s) => s.gryNocne },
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
