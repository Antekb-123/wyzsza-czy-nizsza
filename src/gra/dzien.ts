// Wyścig dnia: te same pary dla wszystkich, jedna próba, seria dni.
import { dzienPo } from './czas'
import { AUTA } from '../dane/paczki'
import { KATEGORIE } from './kategorie'
import { czytajJson, zapisz } from './pamiec'
import { czytajRekord, zapiszRekord } from './rekord'
import { czytajStatystyki, zanotujGre, zmienStatystyki } from './statystyki'
import { czyPremia, czyTrafi, type Przejazd, type Runda, ulozRundy, wartosc } from './zasady'

export const ILE_PAR = 15

/** Losowanie, które dla tego samego tekstu zawsze daje te same liczby (FNV-1a + mulberry32). */
export function losowanieZTekstu(tekst: string): () => number {
  let stan = 2166136261
  for (let i = 0; i < tekst.length; i++) stan = Math.imul(stan ^ tekst.charCodeAt(i), 16777619)
  return () => {
    stan = (stan + 0x6d2b79f5) | 0
    let t = Math.imul(stan ^ (stan >>> 15), 1 | stan)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type SeriaDni = { dni: number; ostatni: string }

// Pary zapisujemy razem z odpowiedziami, żeby dziennik zgadzał się nawet po zmianie bazy aut.
export type Wyscig = { data: string; pary: [lewe: string, prawe: string, kategoria: string][]; przebieg: Przejazd[]; archiwum?: true } // archiwum = odrobiony po czasie

/** Dobre odpowiedzi, najwyżej tyle, ile jest par. Od nich zależy osiągnięcie za komplet. */
export const dobreZ = (przebieg: Przejazd[]) => przebieg.filter((p) => p.dobrze).length
export const premieZ = (przebieg: Przejazd[]) => przebieg.filter(czyPremia).length
/** Wynik wyścigu: dobre odpowiedzi i premie za szybkość. */
export const punktyZ = (przebieg: Przejazd[]) => dobreZ(przebieg) + premieZ(przebieg)
/** Średni czas odpowiedzi w milisekundach. Null dla wyścigów sprzed limitu. */
export function sredniCzas(przebieg: Przejazd[]): number | null {
  const czasy = przebieg.flatMap((p) => p.czas ?? [])
  return czasy.length ? czasy.reduce((a, b) => a + b, 0) / czasy.length : null
}
/** Najlepszy wynik z premiami. Najdawniejsze wyścigi znamy tylko z rekordu. */
export const najlepszyWyscig = () =>
  Math.max(czytajRekord('dzien'), ...Object.values(czytajWyscigi()).filter(czyKoniec).map((w) => punktyZ(w.przebieg)))
export const czyKoniec = ({ przebieg }: Wyscig) => przebieg.length >= ILE_PAR

/** Wyścig z podanego dnia albo null, jeśli gracz jeszcze nie zaczął. */
export function czytajWyscig(data: string): Wyscig | null {
  const zapis = czytajJson<Wyscig | StaraProba>('dzien')
  if (zapis?.data !== data) return czytajWyscigi()[data] ?? null
  return 'przebieg' in zapis ? zapis : zeStarej(zapis)
}

/** Wszystkie zaczęte i skończone wyścigi, według daty. */
export const czytajWyscigi = () => czytajJson<Record<string, Wyscig>>('wyscigi') ?? {}

/** Pary z zapisu z danymi aut. Null, gdy któregoś auta nie ma już w bazie. */
export const zapisanePary = ({ pary }: Wyscig): (Runda | null)[] =>
  pary.map(([l, p, k]) => {
    const [lewe, prawe] = [l, p].map((id) => AUTA.find((a) => a.id === id))
    const kategoria = KATEGORIE.find((x) => x.id === k)
    return lewe && prawe && kategoria && wartosc(lewe, kategoria.id) !== null && wartosc(prawe, kategoria.id) !== null
      ? { lewe, prawe, kategoria }
      : null
  })

const wylosujPary = (data: string) =>
  ulozRundy(AUTA.filter((a) => !a.od || a.od <= data), KATEGORIE, ILE_PAR, losowanieZTekstu(`wyzwanie ${data}`))

/** Pary na dany dzień. Zaczęty wyścig ma zawsze te same, co na początku. */
export function paryDnia(data: string): Runda[] {
  const zapis = czytajWyscig(data)
  const zapisane = zapis && zapisanePary(zapis)
  if (zapisane?.every((r) => r !== null)) return zapisane
  return wylosujPary(data)
}

const doZapisu = (rundy: Runda[]) => rundy.map((r) => [r.lewe.id, r.prawe.id, r.kategoria.id] satisfies Wyscig['pary'][number])

// Do grudnia 2026 pomyłka kończyła wyzwanie i zapisywała się tylko liczba punktów.
// Kto zagrał po staremu, może dojechać do końca od następnej pary.
type StaraProba = { data: string; punkty: number; koniec: boolean }
function zeStarej({ data, punkty, koniec }: StaraProba): Wyscig {
  const rundy = wylosujPary(data)
  const ile = punkty + (koniec && punkty < ILE_PAR ? 1 : 0)
  const przebieg = rundy.slice(0, ile).map((r, i): Przejazd => {
    const dobrze = i < punkty
    return { wybor: czyTrafi(r, 'wiecej') === dobrze ? 'wiecej' : 'mniej', dobrze }
  })
  return { data, pary: doZapisu(rundy), przebieg }
}

/** Seria po zagraniu danego dnia: rośnie, gdy poprzednie zagranie było wczoraj. */
export function nastepnaSeria(seria: SeriaDni | null, data: string): SeriaDni {
  // Także wczorajszy wyścig dokończony w starej karcie, gdy dzisiejszy jest już zrobiony.
  if (seria && seria.ostatni >= data) return seria
  return { dni: seria && dzienPo(seria.ostatni) === data ? seria.dni + 1 : 1, ostatni: data }
}

/** Zapisana seria albo null, gdy jej nie ma lub zapis jest uszkodzony. */
function zapisanaSeria(): SeriaDni | null {
  const s = czytajJson<Partial<SeriaDni>>('seria-dni')
  return s && typeof s.dni === 'number' && !Number.isNaN(Date.parse(String(s.ostatni))) ? (s as SeriaDni) : null
}

/** Aktualna seria. Przepada, gdy gracz opuścił cały wczorajszy dzień. */
export function czytajSerie(dzis: string): number {
  const seria = zapisanaSeria()
  return seria && (seria.ostatni === dzis || dzienPo(seria.ostatni) === dzis) ? seria.dni : 0
}

/**
 * Zapisuje przebieg od razu po kliknięciu, jeszcze przed odsłonięciem wyniku.
 * Dzięki temu odświeżenie strony nie daje drugiej próby.
 */
export function zapiszPrzebieg(data: string, rundy: Runda[], przebieg: Przejazd[], archiwum = false) {
  const wyscig: Wyscig = { data, pary: doZapisu(rundy), przebieg, ...(archiwum && { archiwum }) }
  const wyscigi = czytajWyscigi()
  if (wyscigi[data] && czyKoniec(wyscigi[data])) return // np. ten sam wyścig skończony w drugiej karcie
  zapisz('wyscigi', JSON.stringify({ ...wyscigi, [data]: wyscig }))
  if (!archiwum) zapisz('dzien', JSON.stringify(wyscig)) // osobno, bo dzisiejsza próba przetrwa reset postępów
  if (!czyKoniec(wyscig)) return

  const punkty = dobreZ(przebieg)
  if (!archiwum) {
    // Serię buduje tylko jazda na czas, nie odrabianie z archiwum.
    const seria = nastepnaSeria(zapisanaSeria(), data)
    zapisz('seria-dni', JSON.stringify(seria))
    zmienStatystyki((s) => ({ najdluzszaSeria: Math.max(s.najdluzszaSeria, seria.dni) }))
  }
  zanotujGre({ punkty, bezJokera: 0 }) // tu nie ma jokerów, więc ten wynik się nie liczy
  if (punkty > czytajRekord('dzien')) zapiszRekord('dzien', punkty)
}

/** Liczby do dziennika kierowcy. */
export function dziennik(dzis: string) {
  const wyniki = Object.values(czytajWyscigi())
    .filter(czyKoniec)
    .map((w) => punktyZ(w.przebieg))
  return {
    seria: czytajSerie(dzis),
    // Dni sprzed zapisywania historii znamy tylko z najdłuższej serii.
    rozegrane: Math.max(wyniki.length, czytajStatystyki().najdluzszaSeria),
    srednia: wyniki.length ? wyniki.reduce((a, b) => a + b, 0) / wyniki.length : null,
    najlepszy: najlepszyWyscig(),
  }
}
