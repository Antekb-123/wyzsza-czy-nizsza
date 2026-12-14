// Rekord w pamięci przeglądarki, osobny dla każdej kategorii.
const klucz = (kategoria: string) => `wyzsza-czy-nizsza:rekord:${kategoria}`

export function czytajRekord(kategoria: string): number {
  try {
    return Number(localStorage.getItem(klucz(kategoria))) || 0
  } catch {
    return 0 // np. tryb prywatny blokuje zapis
  }
}

export function zapiszRekord(kategoria: string, punkty: number) {
  try {
    localStorage.setItem(klucz(kategoria), String(punkty))
  } catch {
    // Bez zapisu gra dalej działa, tylko rekord nie przetrwa odświeżenia.
  }
}
