import dane from '../dane/sezon.json'

/** Dekoracje na daną porę roku. Żeby je zmienić, wystarczy wpisać inną nazwę w "aktywny" w src/dane/sezon.json. */
export type Sezon = {
  opady: 'snieg' | 'liscie' | null
  czapka: 'mikolaj' | null
  zaspy: boolean // śnieg na poboczu, dachach i drzewach
  lampki: boolean // kolorowe lampki na stacji benzynowej
}

const zestawy = dane.zestawy as Record<string, Sezon>
export const SEZON: Sezon = zestawy[dane.aktywny] ?? zestawy.zwykly
