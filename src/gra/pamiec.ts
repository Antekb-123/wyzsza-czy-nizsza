// Zapis w przeglądarce. Gdy jest zablokowany (np. tryb prywatny), gra działa dalej, tylko nic nie pamięta.
import { czySymulacja } from './czas'

// Testy z udawaną datą mają osobną pamięć, żeby nie psuć prawdziwej serii i rekordów.
const PRZEDROSTEK = `wyzsza-czy-nizsza:${czySymulacja ? 'test:' : ''}`

export function czytaj(klucz: string): string | null {
  try {
    return localStorage.getItem(PRZEDROSTEK + klucz)
  } catch {
    return null
  }
}

export function zapisz(klucz: string, wartosc: string) {
  try {
    localStorage.setItem(PRZEDROSTEK + klucz, wartosc)
  } catch {
    // Nic nie szkodzi, patrz wyżej.
  }
}

/** Odczyt danych zapisanych jako JSON. Null, gdy ich nie ma albo są uszkodzone. */
export function czytajJson<T>(klucz: string): T | null {
  try {
    return JSON.parse(czytaj(klucz) ?? 'null') as T | null
  } catch {
    return null
  }
}

// Ustawienia gracza to nie postępy, a dzisiejsza próba zostaje, żeby reset nie dawał drugiej.
const ZOSTAJE = ['zna-zasady', 'wyciszone', 'monitor', 'paczka', 'dzien']

/** Kasuje rekordy, statystyki, osiągnięcia i serię dni. */
export function usunPostepy() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PRZEDROSTEK) && !ZOSTAJE.includes(k.slice(PRZEDROSTEK.length)))
      .forEach((k) => localStorage.removeItem(k))
  } catch {
    // Nic nie szkodzi, patrz wyżej.
  }
}
