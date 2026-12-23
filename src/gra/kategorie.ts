import type { Auto, PoleLiczbowe } from './typy'

export type Kategoria = {
  id: PoleLiczbowe
  nazwa: string
  opis: string // krótko na ekranie startowym
  jednostka: string
  kolor: string // kolor wartości na karcie; jasny, bo leży na ciemnym dole karty
  etykieta: string // pełna nazwa pod wartością na karcie
  ikona: string // kształt w kwadracie 24×24
  // Pytanie zaczyna się od nazwy auta. Środkowa część jest w kolorze kategorii.
  pytanie: [przed: string, wyroznione: string, po: string]
  wskazowka?: string // drobnym drukiem pod pytaniem
  // Napisy na przyciskach: duży i mały pod spodem.
  wiecej: { duzy: string; maly: string }
  mniej: { duzy: string; maly: string }
  formatuj: (wartosc: number) => string
  // Gra unika remisów, a tutaj także par różniących się o mniej niż ten ułamek (0.05 = 5%).
  minRoznica?: number
  // Różnica między autami (patrz `roznica`): na początku gry co najmniej tyle, po 10 punktach najwyżej tyle.
  trudnosc: [naPoczatku: number, potem: number]
  // Jak mierzyć różnicę. Domyślnie ułamek większej wartości: 0.15 = 15%.
  roznica?: (a: number, b: number) => number
  przedzial: (wartosc: number) => [min: number, max: number] // co pokazuje joker „Podpowiedź”
  zakres: [number, number] // typowe minimum i maksimum, od nich zależy czas odliczania
  licznikOd?: number // od ilu startuje animacja odliczania (domyślnie od zera)
}

/** Okrągły przedział, w którym mieści się wartość, np. 240 przy kroku 100 daje 200–300. */
const przedzial = (wartosc: number, krok: number): [number, number] => {
  const od = Math.floor(wartosc / krok) * krok
  return [od, od + krok]
}

const calkowita = (n: number) => Math.round(n).toLocaleString('pl-PL')

// Nowa kategoria = nowy wpis tutaj.
export const KATEGORIE: Kategoria[] = [
  {
    id: 'moc',
    nazwa: 'Moc',
    opis: 'Które auto ma więcej koni?',
    jednostka: 'KM',
    kolor: '#ff9f1c',
    etykieta: 'moc silnika',
    ikona: 'M14 1 4 14h6l-2 9 11-14h-7z',
    pytanie: ['ma więcej czy mniej', 'koni mechanicznych', '?'],
    wiecej: { duzy: 'Więcej', maly: 'mocniejszy' },
    mniej: { duzy: 'Mniej', maly: 'słabszy' },
    trudnosc: [0.5, 0.15],
    przedzial: (n) => przedzial(n, n < 200 ? 50 : 100),
    zakres: [20, 1900],
    formatuj: calkowita,
  },
  {
    id: 'przyspieszenie',
    nazwa: '0–100 km/h',
    opis: 'Uwaga: mniej sekund = szybsze auto',
    jednostka: 's',
    kolor: '#ffe14d',
    etykieta: '0–100 km/h',
    ikona: 'M9 1h6v2.5h-1.7v1.6a9 9 0 1 1-2.6 0V3.5H9zM11 9v6h2.2V9zM19.5 4.5l2 2-1.5 1.5-2-2z',
    pytanie: ['potrzebuje więcej czy mniej', 'sekund do setki', '?'],
    wskazowka: 'mniej = szybsze',
    wiecej: { duzy: 'Więcej', maly: 'wolniejszy' },
    mniej: { duzy: 'Mniej', maly: 'szybszy' },
    trudnosc: [0.4, 0.15],
    przedzial: (n) => przedzial(n, n < 6 ? 1 : 2),
    zakres: [2, 16],
    formatuj: (n) => n.toLocaleString('pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
  },
  {
    id: 'vmax',
    nazwa: 'Prędkość maksymalna',
    opis: 'Które auto pojedzie szybciej?',
    jednostka: 'km/h',
    kolor: '#ff8f88',
    etykieta: 'prędkość maksymalna',
    ikona: 'M12 4a11 11 0 0 0-9.3 16.9h18.6A11 11 0 0 0 12 4zM17.5 8.5l-3.7 7.3a2.2 2.2 0 1 1-1.7-1.2z',
    pytanie: ['ma większą czy mniejszą', 'prędkość maksymalną', '?'],
    wiecej: { duzy: 'Więcej', maly: 'szybszy' },
    mniej: { duzy: 'Mniej', maly: 'wolniejszy' },
    trudnosc: [0.25, 0.08],
    przedzial: (n) => przedzial(n, 20),
    zakres: [60, 410],
    formatuj: calkowita,
  },
  {
    id: 'cena',
    nazwa: 'Cena nowego',
    opis: 'Ceny w Polsce, orientacyjnie',
    jednostka: 'zł',
    kolor: '#4ade80',
    etykieta: 'cena nowego',
    ikona: 'M2 2h10l10.5 10.5-10 10L2 12zM7 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
    pytanie: ['', 'kosztuje jako nowy', 'więcej czy mniej?'],
    wiecej: { duzy: 'Więcej', maly: 'droższy' },
    mniej: { duzy: 'Mniej', maly: 'tańszy' },
    trudnosc: [0.4, 0.15],
    przedzial: (n) => przedzial(n, n < 200_000 ? 25_000 : n < 500_000 ? 50_000 : 250_000),
    zakres: [55000, 1400000],
    formatuj: calkowita,
    minRoznica: 0.05,
  },
  {
    id: 'rok',
    nazwa: 'Rok premiery',
    opis: 'Które auto jest nowsze?',
    jednostka: '',
    kolor: '#c9b0ff',
    etykieta: 'rok premiery',
    ikona: 'M6 1h3v2h6V1h3v2h4v19H2V3h4zM5 9v10h14V9z',
    pytanie: [': ', 'premiera', 'wcześniej czy później?'],
    wiecej: { duzy: 'Później', maly: 'nowszy' },
    mniej: { duzy: 'Wcześniej', maly: 'starszy' },
    trudnosc: [15, 5], // w latach, bo 2000 i 2015 różnią się o mniej niż 1%
    roznica: (a, b) => Math.abs(a - b),
    przedzial: (n) => [Math.floor(n / 5) * 5, Math.floor(n / 5) * 5 + 4], // np. 1995–1999
    zakres: [1900, 2026],
    formatuj: String, // bez spacji w środku: 2019, nie 2 019
    licznikOd: 1900,
  },
  {
    id: 'masa',
    nazwa: 'Masa auta',
    opis: 'Które auto jest cięższe?',
    jednostka: 'kg',
    kolor: '#6cc5ff',
    etykieta: 'masa auta',
    ikona: 'M12 1a4 4 0 0 1 3.5 6H20l3 15H1L4 7h4.5A4 4 0 0 1 12 1zM12 3.3a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4z',
    pytanie: ['waży więcej czy mniej', 'kilogramów', '?'],
    wiecej: { duzy: 'Więcej', maly: 'cięższy' },
    mniej: { duzy: 'Mniej', maly: 'lżejszy' },
    trudnosc: [0.4, 0.15],
    przedzial: (n) => przedzial(n, n < 1000 ? 100 : 200),
    zakres: [450, 2700],
    formatuj: calkowita,
    minRoznica: 0.08, // producenci różnie liczą masę, więc małe różnice nic nie znaczą
  },
]

// Tryb to lista kategorii, z których gra losuje. Zwykły tryb ma jedną, Mix wszystkie.
export type Tryb = {
  id: string
  nazwa: string // krótka, na liście kategorii
  pelnaNazwa: string // z paczką, na ekranie końca i w udostępnianiu
  opis: string
  kategorie: Kategoria[]
  auta: Auto[]
  naCzas?: boolean
}
