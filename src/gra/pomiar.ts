// Statystyki odwiedzin bez cookies (Umami). Dopóki "id" w uslugi.json jest puste, nic się nie ładuje ani nie wysyła.
// Skąd przyszedł gracz, Umami widzi samo. Do linków na YouTube dopisuj ?utm_source=youtube.
import uslugi from '../dane/uslugi.json'
import { czySymulacja } from './czas'
import { czyNagrywanie } from './nagrywanie'
import { czyTest } from './sprzedaz'

export type Zdarzenie =
  | 'wyscig_start' // pierwsza odpowiedź w dzisiejszym wyścigu
  | 'wyscig_koniec' // dojechane wszystkie pary
  | 'gra_start' // gra bez końca albo na czas
  | 'udostepnij' // kliknięcie, a nie wysłana wiadomość
  | 'z_podstrony' // „Zagraj z tym autem”
  | 'zgloszenie' // wysłany błąd w danych

type Umami = { track: (nazwa: string, dane?: Record<string, string | number>) => void }
const umami = () => (window as { umami?: Umami }).umami

const { skrypt, id } = uslugi.umami
/** Gra autora (komputer, test, nagrywanie) nie zaśmieca statystyk. */
const czyLiczyc = () => id !== '' && import.meta.env.PROD && !czyTest() && !czySymulacja && !czyNagrywanie

let kolejka: [Zdarzenie, Record<string, string | number>?][] = [] // zdarzenia sprzed wczytania skryptu

export function uruchomPomiar() {
  if (!czyLiczyc()) return
  const s = document.createElement('script')
  s.defer = true
  s.src = skrypt
  s.dataset.websiteId = id
  s.dataset.doNotTrack = 'true'
  s.onload = () => {
    for (const z of kolejka) umami()?.track(...z)
    kolejka = []
  }
  s.onerror = () => (kolejka = []) // np. bloker reklam
  document.head.append(s)
}

/** Ostatnie zdarzenia w trybie testowym, do podglądu w Profilu. */
export const podglad: string[] = []

/** Jedna cecha na zdarzenie, bo Umami liczy każdą do miesięcznego limitu. */
export function zdarzenie(nazwa: Zdarzenie, dane?: Record<string, string | number>) {
  if (czyTest()) podglad.unshift(nazwa + (dane ? ` (${Object.values(dane).join(', ')})` : ''))
  if (!czyLiczyc()) return
  if (umami()) umami()!.track(nazwa, dane)
  else if (kolejka.length < 20) kolejka.push([nazwa, dane])
}
