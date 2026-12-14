import { czytaj, zapisz } from './pamiec'

// Rekord jest osobny dla każdej kategorii.
export const czytajRekord = (kategoria: string) => Number(czytaj(`rekord:${kategoria}`)) || 0
export const zapiszRekord = (kategoria: string, punkty: number) => zapisz(`rekord:${kategoria}`, String(punkty))
