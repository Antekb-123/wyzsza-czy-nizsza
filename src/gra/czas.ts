// Czas polski, niezależnie od tego, gdzie jest gracz i co ma ustawione w telefonie.
const ZEGAR = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Europe/Warsaw',
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
})

/** O ile polski zegar wyprzedza UTC w danej chwili (zimą 1 h, latem 2 h). */
function przesuniecieStrefy(chwila: number): number {
  const c = Object.fromEntries(ZEGAR.formatToParts(chwila).map((p) => [p.type, Number(p.value)]))
  return Date.UTC(c.year, c.month - 1, c.day, c.hour, c.minute, c.second) - Math.floor(chwila / 1000) * 1000
}

/** Zamienia polską godzinę (zapisaną tak, jakby była w UTC) na prawdziwą chwilę. */
function zPolskiego(scienny: number): number {
  const zgrubnie = scienny - przesuniecieStrefy(scienny)
  return scienny - przesuniecieStrefy(zgrubnie)
}

/** Data w Polsce, np. "2026-12-14". */
export const dzienPolski = (chwila: number) => new Date(chwila + przesuniecieStrefy(chwila)).toISOString().slice(0, 10)

export function dzienPo(data: string): string {
  return new Date(Date.parse(data) + 86_400_000).toISOString().slice(0, 10)
}

/** Ile milisekund zostało do północy w Polsce. Uwzględnia zmianę czasu. */
export const doPolnocy = (chwila: number) => zPolskiego(Date.parse(dzienPo(dzienPolski(chwila)))) - chwila

// --- Ukryta symulacja daty, tylko do testów ---
// Działa wyłącznie przy `npm run dev`, w opublikowanej grze nie ma jej wcale:
//   http://localhost:5173/?data=2026-12-20            → południe tego dnia
//   http://localhost:5173/?data=2026-12-20T23:59:50   → dziesięć sekund przed północą
function wczytajSymulacje(): number | null {
  if (typeof window === 'undefined' || !import.meta.env.DEV) return null
  const data = new URLSearchParams(window.location.search).get('data')
  if (!data) return null
  const scienny = Date.parse(`${data.includes('T') ? data : `${data}T12:00:00`}Z`)
  return Number.isNaN(scienny) ? null : zPolskiego(scienny) - Date.now()
}

const symulacja = wczytajSymulacje()
export const czySymulacja = symulacja !== null

export const teraz = () => Date.now() + (symulacja ?? 0)
export const dzisiaj = () => dzienPolski(teraz())
