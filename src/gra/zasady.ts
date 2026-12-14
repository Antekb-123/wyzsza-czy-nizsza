// Same zasady gry, bez wyglądu. Żadna funkcja tutaj nie wie nic o ekranie.
import type { Kategoria } from './kategorie'
import type { Auto, Odpowiedz, PoleLiczbowe } from './typy'

export type Runda = {
  lewe: Auto
  prawe: Auto
  kategoria: Kategoria // o co pytamy
}

export type Gra = Runda & {
  kategorie: Kategoria[] // z czego losujemy (w zwykłym trybie tylko jedna)
  rundy: Runda[] | null // z góry ustalone pary (wyzwanie dnia), null = losujemy na bieżąco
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

export function potasuj<T>(lista: T[], losuj: () => number = Math.random): T[] {
  const wynik = [...lista]
  for (let i = wynik.length - 1; i > 0; i--) {
    const j = Math.floor(losuj() * (i + 1))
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
function nastepnaRunda(
  lewe: Auto,
  talia: Auto[],
  kategorie: Kategoria[],
  poprzednia?: Kategoria,
  losuj?: () => number,
) {
  // Najpierw szukamy pary z wyraźną różnicą, a jeśli takiej nie ma, bierzemy dowolną.
  for (const pilnujRoznicy of [true, false]) {
    for (const prawe of talia) {
      const pasujace = kategorie.filter((k) => paraPasuje(lewe, prawe, k, pilnujRoznicy))
      if (pasujace.length === 0) continue
      const inne = pasujace.filter((k) => k !== poprzednia) // w Mixie nie pytamy dwa razy z rzędu o to samo
      const [kategoria] = potasuj(inne.length > 0 ? inne : pasujace, losuj)
      return { lewe, prawe, kategoria, talia: talia.filter((a) => a !== prawe) }
    }
  }
  return null
}

const zDanymi = (auta: Auto[], kategorie: Kategoria[]) =>
  auta.filter((a) => kategorie.some((k) => wartosc(a, k.id) !== null))

export function nowaGra(auta: Auto[], kategorie: Kategoria[]): Gra {
  const [lewe, ...talia] = potasuj(zDanymi(auta, kategorie))
  const runda = lewe && nastepnaRunda(lewe, talia, kategorie)
  if (!runda) throw new Error('Za mało aut z danymi w tym trybie')
  return { ...runda, kategorie, rundy: null, punkty: 0, faza: 'pytanie', wybor: null, komplet: false }
}

/** Układa z góry ciąg rund: prawe auto z jednej jest lewym w następnej. */
export function ulozRundy(auta: Auto[], kategorie: Kategoria[], ile: number, losuj: () => number): Runda[] {
  let [lewe, ...talia] = potasuj(zDanymi(auta, kategorie), losuj)
  const rundy: Runda[] = []
  while (rundy.length < ile) {
    const runda = nastepnaRunda(lewe, talia, kategorie, rundy.at(-1)?.kategoria, losuj)
    if (!runda) throw new Error('Za mało aut, żeby ułożyć rundy')
    rundy.push({ lewe, prawe: runda.prawe, kategoria: runda.kategoria })
    lewe = runda.prawe
    talia = runda.talia
  }
  return rundy
}

/** Gra na ustalonych rundach. Można ją wznowić od zdobytych już punktów. */
export function graZRund(rundy: Runda[], punkty: number): Gra {
  return { ...rundy[punkty], kategorie: [], talia: [], rundy, punkty, faza: 'pytanie', wybor: null, komplet: false }
}

/** Przy remisie każda odpowiedź jest dobra. */
export function czyDobrze(lewa: number, prawa: number, odpowiedz: Odpowiedz): boolean {
  return odpowiedz === 'wiecej' ? prawa >= lewa : prawa <= lewa
}

export function czyTrafi({ lewe, prawe, kategoria }: Runda, wybor: Odpowiedz): boolean {
  return czyDobrze(wartosc(lewe, kategoria.id)!, wartosc(prawe, kategoria.id)!, wybor)
}

export function odpowiedz(gra: Gra, wybor: Odpowiedz): Gra {
  if (gra.faza !== 'pytanie') return gra // chroni przed podwójnym kliknięciem
  return { ...gra, faza: 'odliczanie', wybor }
}

/** Koniec odliczania: sprawdzamy odpowiedź. */
export function ujawnij(gra: Gra): Gra {
  if (gra.faza !== 'odliczanie') return gra
  return czyTrafi(gra, gra.wybor!) ? { ...gra, faza: 'dobrze', punkty: gra.punkty + 1 } : { ...gra, faza: 'zle' }
}

/** Po pokazaniu wyniku: następna runda albo koniec gry. */
export function dalej(gra: Gra): Gra {
  if (gra.faza === 'zle') return { ...gra, faza: 'koniec' }
  if (gra.faza !== 'dobrze') return gra
  const runda = gra.rundy
    ? gra.rundy[gra.punkty]
    : nastepnaRunda(gra.prawe, gra.talia, gra.kategorie, gra.kategoria)
  if (!runda) return { ...gra, faza: 'koniec', komplet: true }
  return { ...gra, ...runda, faza: 'pytanie', wybor: null }
}
