import { ILE_PAR } from './dzien'

const link = () => window.location.origin + window.location.pathname

export const tekstWyniku = (punkty: number, tryb: string) =>
  `Mam ${punkty} pkt w Wyższa czy niższa – ${tryb} 🚗 Pobijesz? ${link()}`

export const ileDni = (dni: number) => `${dni} ${dni === 1 ? 'dzień' : 'dni'}`
export const krotkaData = (data: string) => `${data.slice(8, 10)}.${data.slice(5, 7)}`
export const siatka = (punkty: number) => '🟩'.repeat(punkty) + (punkty < ILE_PAR ? '🟥' : '')

export const tekstDnia = (data: string, punkty: number, seria: number) =>
  [
    `Wyższa czy niższa – ${krotkaData(data)} 🚗`,
    siatka(punkty),
    `${punkty}/${ILE_PAR}${seria > 0 ? ` | seria 🔥 ${ileDni(seria)}` : ''}`,
    link(),
  ].join('\n')

/** Na telefonie otwiera systemowe okno udostępniania, na komputerze kopiuje do schowka. */
export async function udostepnij(tekst: string): Promise<'udostepniono' | 'skopiowano' | 'blad'> {
  const telefon = window.matchMedia('(pointer: coarse)').matches
  if (telefon && 'share' in navigator) {
    try {
      await navigator.share({ text: tekst })
      return 'udostepniono'
    } catch (blad) {
      if (blad instanceof DOMException && blad.name === 'AbortError') return 'udostepniono' // gracz zamknął okno
    }
  }
  try {
    await navigator.clipboard.writeText(tekst)
    return 'skopiowano'
  } catch {
    return 'blad' // np. strona bez https albo brak zgody
  }
}
