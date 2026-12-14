// Wyzwanie dnia: te same pary dla wszystkich, jedna próba, seria dni.
import { dzienPo } from './czas'
import type { Kategoria } from './kategorie'
import { czytajJson, zapisz } from './pamiec'
import { czytajRekord, zapiszRekord } from './rekord'
import { zanotujGre, zmienStatystyki } from './statystyki'
import type { Auto } from './typy'
import { type Runda, ulozRundy } from './zasady'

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

export const paryDnia = (data: string, auta: Auto[], kategorie: Kategoria[]): Runda[] =>
  ulozRundy(auta, kategorie, ILE_PAR, losowanieZTekstu(`wyzwanie ${data}`))

export type Proba = { data: string; punkty: number; koniec: boolean }
export type SeriaDni = { dni: number; ostatni: string }

/** Próba z podanego dnia albo null, jeśli gracz jeszcze nie zaczął. */
export function czytajProbe(data: string): Proba | null {
  const proba = czytajJson<Proba>('dzien')
  return proba?.data === data ? proba : null
}

/** Seria po zagraniu danego dnia: rośnie, gdy poprzednie zagranie było wczoraj. */
export function nastepnaSeria(seria: SeriaDni | null, data: string): SeriaDni {
  if (seria?.ostatni === data) return seria
  return { dni: seria && dzienPo(seria.ostatni) === data ? seria.dni + 1 : 1, ostatni: data }
}

/** Aktualna seria. Przepada, gdy gracz opuścił cały wczorajszy dzień. */
export function czytajSerie(dzis: string): number {
  const seria = czytajJson<SeriaDni>('seria-dni')
  return seria && (seria.ostatni === dzis || dzienPo(seria.ostatni) === dzis) ? seria.dni : 0
}

/**
 * Zapisuje odpowiedź od razu po kliknięciu, jeszcze przed odsłonięciem wyniku.
 * Dzięki temu odświeżenie strony nie daje drugiej próby.
 */
export function zapiszOdpowiedz(data: string, punktyPrzed: number, dobrze: boolean) {
  const punkty = punktyPrzed + (dobrze ? 1 : 0)
  const koniec = !dobrze || punkty === ILE_PAR
  zapisz('dzien', JSON.stringify({ data, punkty, koniec } satisfies Proba))
  if (!koniec) return

  const seria = nastepnaSeria(czytajJson<SeriaDni>('seria-dni'), data)
  zapisz('seria-dni', JSON.stringify(seria))
  zmienStatystyki((s) => ({ najdluzszaSeria: Math.max(s.najdluzszaSeria, seria.dni) }))
  zanotujGre({ punkty, bezJokera: 0 }) // tu nie ma jokerów, więc ten wynik się nie liczy
  if (punkty > czytajRekord('dzien')) zapiszRekord('dzien', punkty)
}
