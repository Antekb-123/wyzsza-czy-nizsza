import type { Przejazd } from './zasady'
import { ILE_PAR, punktyZ } from './dzien'
import { numerWyscigu } from './kalendarz'

export const link = () => window.location.origin + window.location.pathname

export const tekstWyniku = (punkty: number, tryb: string) =>
  `Mam ${punkty} pkt w Wyższa czy niższa – ${tryb} 🚗 Pobijesz? ${link()}`

export const ileDni = (dni: number) => `${dni} ${dni === 1 ? 'dzień' : 'dni'}`

/** Kwadraciki po pięć w rzędzie: zielony = dobrze, czerwony = pudło. */
const siatka = (przebieg: Przejazd[]) =>
  przebieg.map((p, i) => (p.dobrze ? '🟩' : '🟥') + (i % 5 === 4 && i < przebieg.length - 1 ? '\n' : '')).join('')

export const tekstWyscigu = (data: string, przebieg: Przejazd[], seria: number) =>
  [
    `Wyższa czy niższa – Wyścig #${numerWyscigu(data)} 🏁`,
    siatka(przebieg),
    `${punktyZ(przebieg)}/${ILE_PAR}${seria > 1 ? ` | seria 🔥 ${ileDni(seria)}` : ''}`,
    link(),
  ].join('\n')

export async function kopiuj(tekst: string): Promise<'skopiowano' | 'blad'> {
  try {
    await navigator.clipboard.writeText(tekst)
    return 'skopiowano'
  } catch {
    return 'blad' // np. strona bez https albo brak zgody
  }
}

export const moznaUdostepnic = 'share' in navigator

/** Systemowe okno udostępniania. False, gdy się nie otworzyło. */
export async function oknoUdostepniania(co: ShareData): Promise<boolean> {
  try {
    await navigator.share(co)
    return true
  } catch (blad) {
    return blad instanceof DOMException && blad.name === 'AbortError' // gracz sam zamknął okno
  }
}

/** Na telefonie otwiera systemowe okno udostępniania, na komputerze kopiuje do schowka. */
export async function udostepnij(tekst: string): Promise<'udostepniono' | 'skopiowano' | 'blad'> {
  const telefon = window.matchMedia('(pointer: coarse)').matches
  if (telefon && moznaUdostepnic && (await oknoUdostepniania({ text: tekst }))) return 'udostepniono'
  return kopiuj(tekst)
}
