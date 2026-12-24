// Kopia postępów w pliku: przenosi grę na inne urządzenie bez konta i bez serwera.
import { dzisiaj } from './czas'
import { czytaj, czytajJson, klucze, usunPostepy, zapisz } from './pamiec'

const GRA = 'wyzsza-czy-nizsza'
type Dane = Record<string, string>
type Kopia = { gra: typeof GRA; wersja: 1; data: string; dane: Dane }

const obiekt = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
const liczba = (x: unknown) => typeof x === 'number' && Number.isFinite(x) && x >= 0
const napis = (x: unknown) => typeof x === 'string'
const DATA = /^\d{4}-\d{2}-\d{2}$/

const czyWyscig = (x: unknown) =>
  obiekt(x) &&
  DATA.test(String(x.data)) &&
  Array.isArray(x.pary) &&
  x.pary.every((p) => Array.isArray(p) && p.length === 3 && p.every(napis)) &&
  Array.isArray(x.przebieg) &&
  x.przebieg.length <= x.pary.length &&
  x.przebieg.every((p) => obiekt(p) && (p.wybor === 'wiecej' || p.wybor === 'mniej' || (p.wybor === null && !p.dobrze)) && typeof p.dobrze === 'boolean' && (p.czas === undefined || liczba(p.czas)) && (p.premia === undefined || typeof p.premia === 'boolean'))

const LISTY = ['widziane', 'odznaki']
const czyStatystyki = (x: unknown) =>
  obiekt(x) &&
  Object.entries(x).every(([k, w]) =>
    LISTY.includes(k) ? Array.isArray(w) && w.every(napis) : k === 'pomylki' ? obiekt(w) && Object.values(w).every(liczba) : liczba(w),
  )

const json = (sprawdz: (x: unknown) => boolean) => (tekst: string) => {
  try {
    return sprawdz(JSON.parse(tekst))
  } catch {
    return false
  }
}
const przelacznik = (tekst: string) => tekst === '0' || tekst === '1'

// Do kopii trafia tylko to, co jest na tej liście. Przy wczytywaniu każda rzecz musi przejść swoje sprawdzenie.
const ZASADY: Record<string, (tekst: string) => boolean> = {
  statystyki: json(czyStatystyki),
  wyscigi: json((x) => obiekt(x) && Object.entries(x).every(([data, w]) => czyWyscig(w) && (w as { data: string }).data === data)),
  dzien: json(czyWyscig),
  'seria-dni': json((x) => obiekt(x) && liczba(x.dni) && DATA.test(String(x.ostatni))),
  'zna-zasady': przelacznik, // ze starszych wersji gry
  wyciszone: przelacznik,
  monitor: przelacznik,
  spokojny: przelacznik,
  paczka: (t) => /^[a-z]{1,20}$/.test(t),
  licencja: (t) => /^[A-Z0-9-]{1,60}$/.test(t),
}
const czyRekord = (klucz: string) => /^rekord:[a-z0-9:-]{1,60}$/i.test(klucz)
const pasuje = (klucz: string, tekst: string) => (czyRekord(klucz) ? /^\d{1,6}$/.test(tekst) : Object.hasOwn(ZASADY, klucz) && ZASADY[klucz](tekst))

/** Pobiera plik z postępami na urządzenie gracza. */
export function pobierzKopie() {
  const dane: Dane = {}
  for (const k of klucze()) {
    const tekst = czytaj(k)
    if (tekst !== null && pasuje(k, tekst)) dane[k] = tekst
  }
  const kopia: Kopia = { gra: GRA, wersja: 1, data: dzisiaj(), dane }
  const adres = URL.createObjectURL(new Blob([JSON.stringify(kopia, null, 1)], { type: 'application/json' }))
  const link = Object.assign(document.createElement('a'), { href: adres, download: `${GRA}-postepy-${kopia.data}.json` })
  link.click()
  setTimeout(() => URL.revokeObjectURL(adres), 10_000)
}

/** Czyta plik i sprawdza, czy to cała, nieuszkodzona kopia. Null = nie nadaje się. Niczego jeszcze nie zapisuje. */
export function odczytajKopie(tekst: string): Kopia | null {
  try {
    const k: unknown = JSON.parse(tekst)
    if (!obiekt(k) || k.gra !== GRA || k.wersja !== 1 || !DATA.test(String(k.data)) || !obiekt(k.dane)) return null
    const dobre = Object.entries(k.dane).every(([klucz, w]) => typeof w === 'string' && pasuje(klucz, w))
    return dobre ? (k as Kopia) : null
  } catch {
    return null
  }
}

/** Zastępuje postępy w tej przeglądarce postępami z kopii. Dzisiejszego wyścigu nie da się tak powtórzyć. */
export function wczytajKopie({ dane }: Kopia) {
  const dzis = dzisiaj()
  const zaczety = czytajJson<{ data: string }>('dzien')?.data === dzis
  const dzisiejszy = zaczety ? czytajJson<Record<string, unknown>>('wyscigi')?.[dzis] : undefined
  usunPostepy()
  for (const [klucz, tekst] of Object.entries(dane)) if (!(zaczety && klucz === 'dzien')) zapisz(klucz, tekst)
  if (dzisiejszy) zapisz('wyscigi', JSON.stringify({ ...czytajJson<object>('wyscigi'), [dzis]: dzisiejszy }))
}
