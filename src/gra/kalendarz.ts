// Numer, nazwa i zapis daty wyścigu dnia. Święta zmienia się w src/dane/kalendarz.json.
import { JEZYK } from '../teksty'
import dane from '../dane/kalendarz.json'

const DOBA = 86_400_000
const swieta: Record<string, string> = dane.swieta
const ruchome: Record<string, string> = dane.dniOdWielkanocy

export const PIERWSZY_WYSCIG = dane.wyscigNr1
export const numerWyscigu = (data: string) => Math.round((Date.parse(data) - Date.parse(dane.wyscigNr1)) / DOBA) + 1

/** Niedziela wielkanocna (algorytm Gaussa w wersji Meeusa), jako chwila w UTC. */
function wielkanoc(rok: number): number {
  const a = rok % 19
  const b = Math.floor(rok / 100)
  const c = rok % 100
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const n = h + l - 7 * m + 114
  return Date.UTC(rok, Math.floor(n / 31) - 1, (n % 31) + 1)
}

export function nazwaDnia(data: string): string {
  const odWielkanocy = Math.round((Date.parse(data) - wielkanoc(Number(data.slice(0, 4)))) / DOBA)
  return swieta[data.slice(5)] ?? ruchome[odWielkanocy] ?? dane.zwyklaNazwa
}

const DLUGA = new Intl.DateTimeFormat(JEZYK, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
/** Np. „środa, 23 grudnia”. */
export const dlugaData = (data: string) => DLUGA.format(Date.parse(data))

/** Np. „24.12”. */
export const krotkaData = (data: string) => `${data.slice(8)}.${data.slice(5, 7)}`

const MIESIAC = new Intl.DateTimeFormat(JEZYK, { month: 'long', year: 'numeric', timeZone: 'UTC' })
/** Np. „grudzień 2026” dla „2026-12”. */
export const nazwaMiesiaca = (miesiac: string) => MIESIAC.format(Date.parse(`${miesiac}-01`))

export function przesunMiesiac(miesiac: string, o: number): string {
  const [rok, m] = miesiac.split('-').map(Number)
  return new Date(Date.UTC(rok, m - 1 + o, 1)).toISOString().slice(0, 7)
}

/** Dni miesiąca i to, ile pustych pól jest przed pierwszym (tydzień zaczyna się w poniedziałek). */
export function dniMiesiaca(miesiac: string) {
  const [rok, m] = miesiac.split('-').map(Number)
  const ile = new Date(Date.UTC(rok, m, 0)).getUTCDate()
  return {
    puste: (new Date(Date.UTC(rok, m - 1, 1)).getUTCDay() + 6) % 7,
    dni: Array.from({ length: ile }, (_, i) => `${miesiac}-${String(i + 1).padStart(2, '0')}`),
  }
}
