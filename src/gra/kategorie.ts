import type { PoleLiczbowe } from './typy'

export type Kategoria = {
  id: PoleLiczbowe
  nazwa: string
  jednostka: string
  // Napisy na przyciskach: duży i mały pod spodem.
  wiecej: { duzy: string; maly: string }
  mniej: { duzy: string; maly: string }
}

// Nowa kategoria = nowy wpis tutaj.
export const KATEGORIE: Kategoria[] = [
  {
    id: 'moc',
    nazwa: 'Moc',
    jednostka: 'KM',
    wiecej: { duzy: 'Więcej', maly: 'jest mocniejszy' },
    mniej: { duzy: 'Mniej', maly: 'jest słabszy' },
  },
]

export function formatuj(wartosc: number): string {
  return wartosc.toLocaleString('pl-PL')
}
