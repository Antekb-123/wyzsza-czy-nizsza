import { KATEGORIE, type Tryb } from './kategorie'
import type { Auto } from './typy'
import { wartosc } from './zasady'

const MIN_AUT = 8

/** Tryby, w które da się zagrać: kategoria z garstką aut się nie pokazuje. */
export function dostepneTryby(auta: Auto[]): Tryb[] {
  const kategorie = KATEGORIE.filter((k) => auta.filter((a) => wartosc(a, k.id) !== null).length >= MIN_AUT)
  return [
    { id: 'mix', nazwa: 'Mix', opis: 'Co rundę inna kategoria', kategorie },
    ...kategorie.map((k) => ({ id: k.id, nazwa: k.nazwa, opis: k.opis, kategorie: [k] })),
  ]
}

/** Ten sam tryb, ale na czas. Ma własne id, więc i własny rekord. */
export const naCzas = (tryb: Tryb): Tryb => ({ ...tryb, id: `czas:${tryb.id}`, nazwa: `Na czas: ${tryb.nazwa}`, naCzas: true })
