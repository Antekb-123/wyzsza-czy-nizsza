export function tekstWyniku(punkty: number, tryb: string, link: string): string {
  return `Mam ${punkty} pkt w Wyższa czy niższa – ${tryb} 🚗 Pobijesz? ${link}`
}

/** Kopiuje tekst do schowka. Zwraca false, gdy przeglądarka na to nie pozwala. */
export async function kopiuj(tekst: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(tekst)
    return true
  } catch {
    return false // np. strona bez https albo brak zgody
  }
}
