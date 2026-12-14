// Zapis w przeglądarce. Gdy jest zablokowany (np. tryb prywatny), gra działa dalej, tylko nic nie pamięta.
const PRZEDROSTEK = 'wyzsza-czy-nizsza:'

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
