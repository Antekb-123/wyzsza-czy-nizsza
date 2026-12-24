// Same zasady gry, bez wyglądu. Żadna funkcja tutaj nie wie nic o ekranie.
import type { Kategoria } from './kategorie'
import { CZYTANIE, NA_PREMIE } from './limit'
import type { Auto, Odpowiedz, PoleLiczbowe } from './typy'

export type Runda = {
  lewe: Auto
  prawe: Auto
  kategoria: Kategoria // o co pytamy
}

// Jokery: true = jeszcze do użycia. Każdy działa raz na grę.
export type Jokery = { podpowiedz: boolean; pomin: boolean; szansa: boolean }

// Jedna odpowiedź w wyścigu dnia. `wybor` null = za wolno, `czas` w milisekundach (brak = gra bez limitu albo sprzed jego wprowadzenia).
// `premia` zapisujemy razem z odpowiedzią, żeby zmiana progu nie zmieniała dawnych wyników.
export type Przejazd = { wybor: Odpowiedz | null; dobrze: boolean; czas?: number; premia?: boolean }

export type Gra = Runda & {
  kategorie: Kategoria[] // z czego losujemy (w zwykłym trybie tylko jedna)
  rundy: Runda[] | null // z góry ustalone pary (wyścig dnia), null = losujemy na bieżąco
  przebieg: Przejazd[] // odpowiedzi w wyścigu dnia, po jednej na parę
  talia: Auto[] // auta, które jeszcze czekają na swoją kolej
  punkty: number
  // pytanie → gracz wybiera, odliczanie → licznik się kręci,
  // dobrze/zle → widać wynik, koniec → ekran końca gry
  faza: 'pytanie' | 'odliczanie' | 'dobrze' | 'zle' | 'koniec'
  wybor: Odpowiedz | null // co gracz kliknął w tej rundzie
  zaWolno: boolean // skończył się czas na tę parę
  czas: number | null // ile milisekund trwała odpowiedź w tej rundzie
  widziane: Auto[] // wszystkie auta, które pojawiły się w tej grze
  komplet: boolean // gracz przeszedł wszystkie auta
  seria: number // dobre odpowiedzi z rzędu
  jokery: Jokery | null // null = gra bez jokerów (wyścig dnia)
  bezJokera: number // punkty zdobyte, zanim gracz zużył pierwszego jokera
  podpowiedz: [min: number, max: number] | null // odsłonięty przedział w tej rundzie
  uratowany: boolean // pomyłka, po której gra toczy się dalej
  naCzas: boolean // pomyłka nie kończy gry, tylko zabiera sekundy
  pomylki: number
  poCzasie: boolean // czas minął, ale ostatnia odpowiedź jeszcze się odsłania
}

/** Pewna wartość auta albo null, gdy jej brak lub czeka na sprawdzenie. */
export function wartosc(auto: Auto, pole: PoleLiczbowe): number | null {
  return auto.do_sprawdzenia.includes(pole) ? null : auto[pole]
}

// Masa supersamochodów bywa podana raz na sucho, raz z płynami, więc nie da się ich uczciwie porównać.
// Gdy będzie ujednolicona (PRZEGLAD_DANYCH.md), wystarczy zmienić to na true.
const PYTAJ_O_MASE_SUPERSAMOCHODOW = false
const czySupersamochod = (auto: Auto) => auto.paczki.includes('super')

/** Wartość, o którą wolno zapytać w nowej parze. Dane auta i zapisane wyścigi korzystają z `wartosc`. */
export function doPytania(auto: Auto, pole: PoleLiczbowe): number | null {
  if (pole === 'masa' && !PYTAJ_O_MASE_SUPERSAMOCHODOW && czySupersamochod(auto)) return null
  return wartosc(auto, pole)
}

export function potasuj<T>(lista: T[], losuj: () => number = Math.random): T[] {
  const wynik = [...lista]
  for (let i = wynik.length - 1; i > 0; i--) {
    const j = Math.floor(losuj() * (i + 1))
    ;[wynik[i], wynik[j]] = [wynik[j], wynik[i]]
  }
  return wynik
}

const ILE_ROZGRZEWKI = 10 // po tylu punktach gra osiąga pełną trudność

/** Dozwolona różnica między autami: na początku duża, z każdym punktem mniejsza. */
export function oknoRoznicy({ trudnosc: [naPoczatku, potem] }: Kategoria, punkty: number): [min: number, max: number] {
  const postep = Math.min(punkty / ILE_ROZGRZEWKI, 1)
  // Górna granica schodzi od czterokrotności „łatwej” różnicy do wartości docelowej.
  return [naPoczatku * (1 - postep), naPoczatku * 4 * (1 - postep) + potem * postep]
}

const wzgledna = (x: number, y: number) => Math.abs(x - y) / Math.max(x, y)

/** Jak bardzo para odbiega od ideału. Zero = pasuje, null = brak danych. */
function ocenPare(a: Auto, b: Auto, k: Kategoria, punkty: number | null): number | null {
  const x = doPytania(a, k.id)
  const y = doPytania(b, k.id)
  if (x === null || y === null) return null
  if (x === y) return 1e6 // remis to ostateczność
  if (wzgledna(x, y) < (k.minRoznica ?? 0)) return 1e5
  if (punkty === null) return 0
  const [min, max] = oknoRoznicy(k, punkty)
  const roznica = (k.roznica ?? wzgledna)(x, y)
  return Math.max(min - roznica, roznica - max, 0) / k.trudnosc[0]
}

type Opcje = {
  poprzednia?: Kategoria
  punkty?: number // podane = trudność rośnie z punktami, brak = dowolne pary
  losuj?: () => number
}

/** Dobiera następne auto i kategorię. Null, gdy nie ma już z czego wybierać. */
function nastepnaRunda(lewe: Auto, talia: Auto[], kategorie: Kategoria[], { poprzednia, punkty, losuj }: Opcje = {}) {
  // Bierzemy pierwszą pasującą parę, a gdy żadna nie pasuje idealnie, najbliższą ideału.
  let najlepsza = Infinity
  let wybor: { prawe: Auto; kategorie: Kategoria[] } | null = null
  for (const prawe of talia) {
    const oceny = kategorie.map((k) => ocenPare(lewe, prawe, k, punkty ?? null) ?? Infinity)
    const ocena = Math.min(...oceny)
    if (ocena >= najlepsza) continue
    najlepsza = ocena
    wybor = { prawe, kategorie: kategorie.filter((_, i) => oceny[i] === ocena) }
    if (ocena === 0) break
  }
  if (!wybor) return null
  const { prawe, kategorie: pasujace } = wybor
  const inne = pasujace.filter((k) => k !== poprzednia) // w Mixie nie pytamy dwa razy z rzędu o to samo
  const [kategoria] = potasuj(inne.length > 0 ? inne : pasujace, losuj)
  return { lewe, prawe, kategoria, talia: talia.filter((a) => a !== prawe) }
}

const zDanymi = (auta: Auto[], kategorie: Kategoria[]) =>
  auta.filter((a) => kategorie.some((k) => doPytania(a, k.id) !== null))

const START = { faza: 'pytanie', wybor: null, zaWolno: false, czas: null, komplet: false, podpowiedz: null, uratowany: false } as const

const LICZNIKI = {
  rundy: null,
  przebieg: [],
  punkty: 0,
  seria: 0,
  pomylki: 0,
  bezJokera: 0,
  poCzasie: false,
  naCzas: false,
  jokery: null,
}

/** `pierwsze` = auto, od którego gra się zaczyna (np. z podstrony auta). */
export function nowaGra(auta: Auto[], kategorie: Kategoria[], naCzas = false, pierwsze?: Auto): Gra {
  const losowe = potasuj(zDanymi(auta, kategorie))
  const [lewe, ...talia] = pierwsze ? [pierwsze, ...losowe.filter((a) => a !== pierwsze)] : losowe
  const runda = lewe && nastepnaRunda(lewe, talia, kategorie, { punkty: naCzas ? undefined : 0 })
  if (!runda) throw new Error('Za mało aut z danymi w tym trybie')
  // Na czas nie ma jokerów ani rosnącej trudności: trudnością jest zegar.
  const jokery = naCzas ? null : { podpowiedz: true, pomin: true, szansa: true }
  return { ...LICZNIKI, ...START, ...runda, kategorie, jokery, naCzas, widziane: [lewe, runda.prawe] }
}

/** Układa z góry ciąg rund: prawe auto z jednej jest lewym w następnej. */
export function ulozRundy(auta: Auto[], kategorie: Kategoria[], ile: number, losuj: () => number): Runda[] {
  let [lewe, ...talia] = potasuj(zDanymi(auta, kategorie), losuj)
  const rundy: Runda[] = []
  while (rundy.length < ile) {
    const runda = nastepnaRunda(lewe, talia, kategorie, { poprzednia: rundy.at(-1)?.kategoria, losuj })
    if (!runda) throw new Error('Za mało aut, żeby ułożyć rundy')
    rundy.push({ lewe, prawe: runda.prawe, kategoria: runda.kategoria })
    lewe = runda.prawe
    talia = runda.talia
  }
  return rundy
}

/** Gra na ustalonych rundach: pomyłka jej nie kończy. Można ją wznowić po udzielonych już odpowiedziach. */
export function graZRund(rundy: Runda[], przebieg: Przejazd[]): Gra {
  const nr = przebieg.length
  const punkty = przebieg.filter((p) => p.dobrze).length
  return {
    ...LICZNIKI,
    ...START,
    ...rundy[nr],
    kategorie: [],
    talia: [],
    rundy,
    przebieg,
    punkty,
    pomylki: nr - punkty,
    seria: nr - 1 - przebieg.findLastIndex((p) => !p.dobrze),
    widziane: [rundy[0].lewe, ...rundy.slice(0, nr + 1).map((r) => r.prawe)],
  }
}

/** Przy remisie każda odpowiedź jest dobra. */
export function czyDobrze(lewa: number, prawa: number, odpowiedz: Odpowiedz): boolean {
  return odpowiedz === 'wiecej' ? prawa >= lewa : prawa <= lewa
}

export function czyTrafi({ lewe, prawe, kategoria }: Runda, wybor: Odpowiedz): boolean {
  return czyDobrze(wartosc(lewe, kategoria.id)!, wartosc(prawe, kategoria.id)!, wybor)
}

export function odpowiedz(gra: Gra, wybor: Odpowiedz, czas: number | null = null): Gra {
  if (gra.faza !== 'pytanie') return gra // chroni przed podwójnym kliknięciem
  return { ...gra, faza: 'odliczanie', wybor, czas }
}

/** Czas na parę minął bez odpowiedzi: pokazujemy wartość i liczymy pomyłkę. */
export function zaWolno(gra: Gra, czas: number): Gra {
  return gra.faza === 'pytanie' ? { ...gra, faza: 'odliczanie', zaWolno: true, czas } : gra
}

/** Zapis odpowiedzi. Premia jest za dobrą odpowiedź w mniej niż 4 sekundy od pokazania pary. Samo szybkie klikanie nic nie daje. */
export const przejazd = (wybor: Odpowiedz | null, dobrze: boolean, czas: number | null): Przejazd => ({
  wybor,
  dobrze,
  ...(czas !== null && { czas, premia: dobrze && czas < NA_PREMIE - CZYTANIE }), // `czas` liczy się od końca czytania
})

const DAWNA_PREMIA = 3_000 // do 25 grudnia 2026 próg liczył się od zielonego, a premii nie zapisywaliśmy
export const czyPremia = ({ dobrze, czas, premia }: Przejazd) => premia ?? (dobrze && czas !== undefined && czas < DAWNA_PREMIA)

/** Koniec odliczania: sprawdzamy odpowiedź. */
export function ujawnij(gra: Gra): Gra {
  if (gra.faza !== 'odliczanie') return gra
  const dobrze = gra.wybor !== null && czyTrafi(gra, gra.wybor)
  if (gra.rundy) gra = { ...gra, przebieg: [...gra.przebieg, przejazd(gra.wybor, dobrze, gra.czas)] }
  if (dobrze) {
    const punkty = gra.punkty + 1
    const wszystkieJokery = gra.jokery !== null && Object.values(gra.jokery).every(Boolean)
    return { ...gra, faza: 'dobrze', punkty, seria: gra.seria + 1, bezJokera: wszystkieJokery ? punkty : gra.bezJokera }
  }
  const pomylka: Gra = { ...gra, faza: 'zle', seria: 0, pomylki: gra.pomylki + 1, uratowany: gra.naCzas || gra.rundy !== null }
  // Joker „Druga szansa” włącza się sam przy pierwszej pomyłce.
  return gra.jokery?.szansa ? { ...pomylka, uratowany: true, jokery: { ...gra.jokery, szansa: false } } : pomylka
}

/** Joker „Podpowiedź”: pokazuje przedział, w którym jest wartość prawego auta. */
export function uzyjPodpowiedzi(gra: Gra): Gra {
  if (gra.faza !== 'pytanie' || !gra.jokery?.podpowiedz) return gra
  const { prawe, kategoria, jokery } = gra
  return { ...gra, podpowiedz: kategoria.przedzial(wartosc(prawe, kategoria.id)!), jokery: { ...jokery, podpowiedz: false } }
}

/** Joker „Pomiń”: inne prawe auto, to samo pytanie. Pominięte auto już nie wraca. */
export function pomin(gra: Gra): Gra {
  if (gra.faza !== 'pytanie' || !gra.jokery?.pomin) return gra
  const runda = nastepnaRunda(gra.lewe, gra.talia, [gra.kategoria], { punkty: gra.punkty })
  if (!runda) return gra // nie ma już na co wymienić
  return { ...gra, ...runda, widziane: [...gra.widziane, runda.prawe], podpowiedz: null, jokery: { ...gra.jokery, pomin: false } }
}

/** Czas minął. Odpowiedź kliknięta przed końcem jeszcze się liczy. */
export function koniecCzasu(gra: Gra): Gra {
  return gra.faza === 'pytanie' ? { ...gra, faza: 'koniec' } : { ...gra, poCzasie: true }
}

/** Po pokazaniu wyniku: następna runda albo koniec gry. */
export function dalej(gra: Gra): Gra {
  if (gra.faza !== 'dobrze' && gra.faza !== 'zle') return gra
  if (gra.poCzasie || (gra.faza === 'zle' && !gra.uratowany)) return { ...gra, faza: 'koniec' }
  const runda = gra.rundy
    ? gra.rundy[gra.przebieg.length]
    : nastepnaRunda(gra.prawe, gra.talia, gra.kategorie, {
        poprzednia: gra.kategoria,
        punkty: gra.naCzas ? undefined : gra.punkty,
      })
  if (!runda) return { ...gra, faza: 'koniec', komplet: gra.rundy ? gra.pomylki === 0 : true }
  return { ...gra, ...START, ...runda, widziane: [...gra.widziane, runda.prawe] }
}
