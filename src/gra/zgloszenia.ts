// Zgłaszanie błędów w danych przez Formspree. "formspree" w uslugi.json to końcówka adresu formularza: formspree.io/f/KOŃCÓWKA
import uslugi from '../dane/uslugi.json'
import { zdarzenie } from './pomiar'
import { czyTest } from './sprzedaz'

/** Bez formularza przycisk widać tylko w trybie testowym, żeby gracze nie pisali w próżnię. */
export const czyZgloszenia = () => uslugi.formspree !== '' || czyTest()

export type Zgloszenie = { auto: string; id: string; co: string; w_grze: string; uwagi: string }

/** „proba” = tryb testowy albo komputer autora, nic nie wyszło w świat. */
export async function wyslijZgloszenie(z: Zgloszenie): Promise<'wyslane' | 'proba' | 'blad'> {
  if (czyTest() || !import.meta.env.PROD) {
    zdarzenie('zgloszenie')
    return 'proba'
  }
  try {
    const dane = new FormData()
    for (const [pole, wartosc] of Object.entries(z)) dane.append(pole, wartosc)
    const odp = await fetch(`https://formspree.io/f/${uslugi.formspree}`, { method: 'POST', body: dane, headers: { Accept: 'application/json' } })
    if (!odp.ok) return 'blad'
    zdarzenie('zgloszenie')
    return 'wyslane'
  } catch {
    return 'blad'
  }
}
