import type { Auto, PoleLiczbowe } from './typy'

export type Kategoria = {
  id: PoleLiczbowe
  nazwa: string
  opis: string // krótko na ekranie startowym
  jednostka: string
  kolor: string // kolor wartości na karcie; jasny, bo leży na ciemnym dole karty
  pytanie: (prawe: string, lewe: string) => string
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
    pytanie: (prawe, lewe) => `${prawe} ma więcej czy mniej KM niż ${lewe}?`,
    wiecej: { duzy: 'Więcej', maly: 'jest mocniejszy' },
    mniej: { duzy: 'Mniej', maly: 'jest słabszy' },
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
    pytanie: (prawe, lewe) => `${prawe} potrzebuje do setki więcej czy mniej sekund niż ${lewe}?`,
    wiecej: { duzy: 'Więcej', maly: 'sekund, czyli wolniejszy' },
    mniej: { duzy: 'Mniej', maly: 'sekund, czyli szybszy' },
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
    pytanie: (prawe, lewe) => `${prawe} ma większą czy mniejszą prędkość maksymalną niż ${lewe}?`,
    wiecej: { duzy: 'Więcej', maly: 'pojedzie szybciej' },
    mniej: { duzy: 'Mniej', maly: 'pojedzie wolniej' },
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
    pytanie: (prawe, lewe) => `${prawe} kosztuje jako nowy więcej czy mniej niż ${lewe}?`,
    wiecej: { duzy: 'Więcej', maly: 'jest droższy' },
    mniej: { duzy: 'Mniej', maly: 'jest tańszy' },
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
    pytanie: (prawe, lewe) => `${prawe} zadebiutował później czy wcześniej niż ${lewe}?`,
    wiecej: { duzy: 'Nowszy', maly: 'debiut później' },
    mniej: { duzy: 'Starszy', maly: 'debiut wcześniej' },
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
    pytanie: (prawe, lewe) => `${prawe} waży więcej czy mniej niż ${lewe}?`,
    wiecej: { duzy: 'Więcej', maly: 'jest cięższy' },
    mniej: { duzy: 'Mniej', maly: 'jest lżejszy' },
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
