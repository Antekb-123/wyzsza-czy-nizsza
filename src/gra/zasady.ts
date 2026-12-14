// Same zasady gry, bez wyglądu. Żadna funkcja tutaj nie wie nic o ekranie.
import type { Kategoria } from './kategorie'
import type { Auto, Odpowiedz, PoleLiczbowe } from './typy'

export type Gra = {
  kategorie: Kategoria[] // z czego losujemy (w zwykłym trybie tylko jedna)
  kategoria: Kategoria // o co pytamy w tej rundzie
  lewe: Auto
  prawe: Auto
  talia: Auto[] // auta, które jeszcze czekają na swoją kolej
  punkty: number
  // pytanie → gracz wybiera, odliczanie → licznik się kręci,
  // dobrze/zle → widać wynik, koniec → ekran końca gry
  faza: 'pytanie' | 'odliczanie' | 'dobrze' | 'zle' | 'koniec'
  wybor: Odpowiedz | null // co gracz kliknął w tej rundzie
  komplet: boolean // gracz przeszedł wszystkie auta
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

/** Czy oba auta mają dane i różnią się na tyle, żeby pytanie było uczciwe. */
function paraPasuje(a: Auto, b: Auto, k: Kategoria, pilnujRoznicy: boolean): boolean {
  const x = wartosc(a, k.id)
  const y = wartosc(b, k.id)
  if (x === null || y === null) return false
  return !pilnujRoznicy || (x !== y && Math.abs(x - y) >= (k.minRoznica ?? 0) * Math.max(x, y))
}

/** Dobiera następne auto i kategorię. Null, gdy nie ma już z czego wybierać. */
function nastepnaRunda(lewe: Auto, talia: Auto[], kategorie: Kategoria[], poprzednia?: Kategoria) {
  // Najpierw szukamy pary z wyraźną różnicą, a jeśli takiej nie ma, bierzemy dowolną.
  for (const pilnujRoznicy of [true, false]) {
    for (const prawe of talia) {
      const pasujace = kategorie.filter((k) => paraPasuje(lewe, prawe, k, pilnujRoznicy))
      if (pasujace.length === 0) continue
      const inne = pasujace.filter((k) => k !== poprzednia) // w Mixie nie pytamy dwa razy z rzędu o to samo
      const [kategoria] = potasuj(inne.length > 0 ? inne : pasujace)
      return { lewe, prawe, kategoria, talia: talia.filter((a) => a !== prawe) }
    }
  }
  return null
}

export function nowaGra(auta: Auto[], kategorie: Kategoria[]): Gra {
  const [lewe, ...talia] = potasuj(auta.filter((a) => kategorie.some((k) => wartosc(a, k.id) !== null)))
  const runda = lewe && nastepnaRunda(lewe, talia, kategorie)
  if (!runda) throw new Error('Za mało aut z danymi w tym trybie')
  return { ...runda, kategorie, punkty: 0, faza: 'pytanie', wybor: null, komplet: false }
}

/** Przy remisie każda odpowiedź jest dobra. */
export function czyDobrze(lewa: number, prawa: number, odpowiedz: Odpowiedz): boolean {
  return odpowiedz === 'wiecej' ? prawa >= lewa : prawa <= lewa
}

export function odpowiedz(gra: Gra, wybor: Odpowiedz): Gra {
  if (gra.faza !== 'pytanie') return gra // chroni przed podwójnym kliknięciem
  return { ...gra, faza: 'odliczanie', wybor }
}

/** Koniec odliczania: sprawdzamy odpowiedź. */
export function ujawnij(gra: Gra): Gra {
  if (gra.faza !== 'odliczanie') return gra
  const pole = gra.kategoria.id
  const dobrze = czyDobrze(wartosc(gra.lewe, pole)!, wartosc(gra.prawe, pole)!, gra.wybor!)
  return dobrze ? { ...gra, faza: 'dobrze', punkty: gra.punkty + 1 } : { ...gra, faza: 'zle' }
}

/** Po pokazaniu wyniku: następna runda albo koniec gry. */
export function dalej(gra: Gra): Gra {
  if (gra.faza === 'zle') return { ...gra, faza: 'koniec' }
  if (gra.faza !== 'dobrze') return gra
  const runda = nastepnaRunda(gra.prawe, gra.talia, gra.kategorie, gra.kategoria)
  if (!runda) return { ...gra, faza: 'koniec', komplet: true }
  return { ...gra, ...runda, faza: 'pytanie', wybor: null }
}
