import { KATEGORIE, type Tryb } from './kategorie'
import type { Paczka } from './typy'
import { doPytania } from './zasady'
import { T } from '../teksty'

const MIN_AUT = 12

/** Tryby, w które da się zagrać daną paczką: kategoria z garstką aut się nie pokazuje. */
export function dostepneTryby({ id, nazwa, auta }: Paczka): Tryb[] {
  const kategorie = KATEGORIE.filter((k) => auta.filter((a) => doPytania(a, k.id) !== null).length >= MIN_AUT)
  const tryb = (t: Pick<Tryb, 'id' | 'nazwa' | 'opis' | 'kategorie'>): Tryb =>
    // Każda paczka ma osobne rekordy. „Wszystkie” bez przedrostka, żeby zostały stare rekordy.
    id === 'wszystkie' ? { ...t, auta, pelnaNazwa: t.nazwa } : { ...t, auta, id: `${id}:${t.id}`, pelnaNazwa: `${nazwa}, ${t.nazwa}` }
  return [
    tryb({ id: 'mix', nazwa: T.tryby.mix, opis: T.tryby.coRundeInnaKategoria, kategorie }),
    ...kategorie.map((k) => tryb({ id: k.id, nazwa: k.nazwa, opis: k.opis, kategorie: [k] })),
  ]
}

/** Ten sam tryb, ale na czas. Ma własne id, więc i własny rekord. */
export const naCzas = (tryb: Tryb): Tryb => ({
  ...tryb,
  id: `czas:${tryb.id}`,
  pelnaNazwa: T.tryby.naCzas(tryb.pelnaNazwa),
  naCzas: true,
})

/** Ten sam tryb bez limitu czasu na odpowiedź, też z własnym rekordem. */
export const spokojny = (tryb: Tryb): Tryb => ({ ...tryb, id: `spokojny:${tryb.id}`, pelnaNazwa: T.limit.spokojnyTryb(tryb.pelnaNazwa), spokojny: true })
