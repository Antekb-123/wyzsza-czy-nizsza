// Numer, nazwa i zapis daty wyścigu dnia. Święta zmienia się w src/dane/kalendarz.json.
import dane from '../dane/kalendarz.json'

const DOBA = 86_400_000
const swieta: Record<string, string> = dane.swieta
const ruchome: Record<string, string> = dane.dniOdWielkanocy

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

const DLUGA = new Intl.DateTimeFormat('pl-PL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
/** Np. „środa, 23 grudnia”. */
export const dlugaData = (data: string) => DLUGA.format(Date.parse(data))
