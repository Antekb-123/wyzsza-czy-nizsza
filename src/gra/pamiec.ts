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
