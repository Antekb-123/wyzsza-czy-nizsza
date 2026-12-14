import type { Auto } from './typy'
import { potasuj } from './zasady'

export type Fakt = { auto: string; tekst: string }

/** Losowa ciekawostka o jednym z aut z gry. Null, gdy żadne jej nie ma. */
export function losujCiekawostke(auta: Auto[]): Fakt | null {
  const [auto] = potasuj(auta.filter((a) => a.ciekawostka))
  return auto ? { auto: `${auto.marka} ${auto.model}`, tekst: auto.ciekawostka! } : null
}
