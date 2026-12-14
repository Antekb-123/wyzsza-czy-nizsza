// Same zasady gry, bez wyglądu. Żadna funkcja tutaj nie wie nic o ekranie.
import type { Auto, Odpowiedz, PoleLiczbowe } from './typy'

export type Gra = {
  lewe: Auto
  prawe: Auto
  talia: Auto[] // auta, które jeszcze czekają na swoją kolej
  punkty: number
  // pytanie → gracz wybiera, dobrze/zle → widać wynik, koniec → ekran końca gry
  faza: 'pytanie' | 'dobrze' | 'zle' | 'koniec'
}

/** Pewna wartość auta albo null, gdy jej brak lub czeka na sprawdzenie. */
export function wartosc(auto: Auto, pole: PoleLiczbowe): number | null {
  return auto.do_sprawdzenia.includes(pole) ? null : auto[pole]
}

export function potasuj<T>(lista: T[]): T[] {
  const wynik = [...lista]
  for (let i = wynik.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[wynik[i], wynik[j]] = [wynik[j], wynik[i]]
  }
  return wynik
}

export function nowaGra(auta: Auto[], pole: PoleLiczbowe): Gra {
  const [lewe, prawe, ...talia] = potasuj(auta.filter((a) => wartosc(a, pole) !== null))
  if (!lewe || !prawe) throw new Error(`Za mało aut z danymi w kategorii „${pole}”`)
  return { lewe, prawe, talia, punkty: 0, faza: 'pytanie' }
}

/** Przy remisie każda odpowiedź jest dobra. */
export function czyDobrze(lewa: number, prawa: number, odpowiedz: Odpowiedz): boolean {
  return odpowiedz === 'wiecej' ? prawa >= lewa : prawa <= lewa
}

export function odpowiedz(gra: Gra, pole: PoleLiczbowe, wybor: Odpowiedz): Gra {
  if (gra.faza !== 'pytanie') return gra // chroni przed podwójnym kliknięciem
  const dobrze = czyDobrze(wartosc(gra.lewe, pole)!, wartosc(gra.prawe, pole)!, wybor)
  return dobrze
    ? { ...gra, faza: 'dobrze', punkty: gra.punkty + 1 }
    : { ...gra, faza: 'zle' }
}

/** Po pokazaniu wyniku: następna runda albo koniec gry. */
export function dalej(gra: Gra): Gra {
  if (gra.faza === 'zle') return { ...gra, faza: 'koniec' }
  if (gra.faza !== 'dobrze') return gra
  const [nastepne, ...reszta] = gra.talia
  if (!nastepne) return { ...gra, faza: 'koniec' } // gracz przeszedł wszystkie auta
  return { ...gra, lewe: gra.prawe, prawe: nastepne, talia: reszta, faza: 'pytanie' }
}
