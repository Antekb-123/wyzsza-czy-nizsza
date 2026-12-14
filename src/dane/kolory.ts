// Tło karty zależy od marki. Kolory są na tyle ciemne, żeby biały tekst był czytelny.
const KOLORY: Record<string, string> = {
  'Alfa Romeo': '#7c1024',
  BMW: '#4a3a8c',
  Bugatti: '#1b5faa',
  Ferrari: '#c40d0d',
  Fiat: '#1b6680',
  Ford: '#0b4a8f',
  Honda: '#465163',
  Lamborghini: '#47730f',
  Mazda: '#7a2850',
  McLaren: '#b84a08',
  'Mercedes-AMG': '#0e6663',
  Porsche: '#6a5a33',
  Toyota: '#a3161e',
  Volkswagen: '#1d429c',
  Škoda: '#0e6b45',
}

export const kolorMarki = (marka: string) => KOLORY[marka] ?? '#3b3f4a'
