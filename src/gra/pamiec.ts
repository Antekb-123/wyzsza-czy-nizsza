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

export function usun(klucz: string) {
  try {
    localStorage.removeItem(PRZEDROSTEK + klucz)
  } catch {
    // Nic nie szkodzi, patrz wyżej.
  }
}

/** Nazwy wszystkich zapisanych rzeczy, bez przedrostka. */
export function klucze(): string[] {
  try {
    return Object.keys(localStorage)
      .filter((k) => k.startsWith(PRZEDROSTEK))
      .map((k) => k.slice(PRZEDROSTEK.length))
      .filter((k) => czySymulacja || !k.startsWith('test:'))
  } catch {
    return []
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

// Ustawienia gracza i licencja to nie postępy. Dzisiejsza próba i limit zostają, żeby reset nie dawał drugiej szansy.
const ZOSTAJE = ['zna-zasady', 'wyciszone', 'monitor', 'spokojny', 'start-pary', 'paczka', 'dzien', 'licencja', 'limit', 'tryb-testowy', 'zgoda', 'kadr-auto']

/** Kasuje rekordy, statystyki, osiągnięcia i serię dni. */
export function usunPostepy() {
  klucze()
    .filter((k) => !ZOSTAJE.includes(k))
    .forEach(usun)
}
