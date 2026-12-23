// Wersja „Bez limitu”. Na razie działa WYŁĄCZNIE w trybie testowym: nie ma tu żadnych płatności ani kluczy.
// Poza testem gra jest w całości darmowa i bez limitów, bo gracz nie miałby jak ich zdjąć.
//   włączenie:  ?test=1 w adresie albo przełącznik w Profilu (tylko przy `npm run dev`)
//   wyłączenie: ?test=0 albo przycisk w panelu testowym
import ustawienia from '../dane/sprzedaz.json'
import { dzisiaj } from './czas'
import { czytaj, czytajJson, usun, zapisz } from './pamiec'

export const CENA = ustawienia.cena
export const GRY_DZIENNIE = ustawienia.gryDziennie

const adres = new URL(window.location.href)
const zAdresu = adres.searchParams.get('test')
if (zAdresu === '1' || zAdresu === '0') {
  zapisz('tryb-testowy', zAdresu)
  // Wybór jest już zapamiętany. Bez tego odświeżenie strony cofałoby wyłączenie przyciskiem.
  adres.searchParams.delete('test')
  window.history.replaceState(null, '', adres)
}

export const czyTest = () => czytaj('tryb-testowy') === '1'
export const ustawTest = (wlaczony: boolean) => zapisz('tryb-testowy', wlaczony ? '1' : '0')

// --- Kod licencyjny ---
// Kod ma postać TEST-XXXX-XXXX-XXXX. Ostatni znak to suma kontrolna, więc literówka od razu wychodzi.
const ZNAKI = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // bez znaków, które łatwo pomylić: I, L, O, 0, 1
const DLUGOSC = 12

function sumaKontrolna(znaki: string): string {
  let suma = 7
  for (const z of znaki) suma = (suma * 31 + ZNAKI.indexOf(z) + 1) % 9973
  return ZNAKI[suma % ZNAKI.length]
}

/** Zostawia same litery i cyfry, więc kod można wkleić ze spacjami, bez kresek albo małymi literami. */
function uporzadkuj(wpisane: string): string {
  const [, reszta] = wpisane.toUpperCase().replace(/[^A-Z0-9]/g, '').match(/^TEST(.*)$/) ?? []
  return reszta ? `TEST-${reszta.match(/.{1,4}/g)!.join('-')}` : ''
}

function czyPoprawny(kod: string): boolean {
  const znaki = kod.replace(/^TEST-/, '').replaceAll('-', '')
  return znaki.length === DLUGOSC && [...znaki].every((z) => ZNAKI.includes(z)) && sumaKontrolna(znaki.slice(0, -1)) === znaki.at(-1)
}

/** Udaje zakup i zwraca nowy kod. Prawdziwy kod przyśle kiedyś operator płatności. */
export function kupTestowo(): string {
  const los = [...crypto.getRandomValues(new Uint32Array(DLUGOSC - 1))].map((n) => ZNAKI[n % ZNAKI.length]).join('')
  const kod = uporzadkuj(`TEST${los}${sumaKontrolna(los)}`)
  zapisz('licencja', kod)
  return kod
}

/**
 * Sprawdza wpisany kod i zapamiętuje go w tej przeglądarce. Zwraca false, gdy kod jest zły.
 * To jedyne miejsce, które trzeba będzie podmienić na pytanie do operatora, dlatego już teraz jest async.
 */
export async function wpiszKod(wpisane: string): Promise<boolean> {
  const kod = uporzadkuj(wpisane)
  if (!czyTest() || !czyPoprawny(kod)) return false
  zapisz('licencja', kod)
  return true
}

/** Kod zapisany w tej przeglądarce albo null. */
export function czytajKod(): string | null {
  const kod = czytaj('licencja')
  return kod && czyPoprawny(kod) ? kod : null
}
export const usunKod = () => usun('licencja')

// --- Co wolno w wersji darmowej ---
/** Czy ten gracz ma ograniczenia wersji darmowej. */
export const czyDarmowa = () => czyTest() && czytajKod() === null

export const czyPaczkaZamknieta = (id: string) => czyDarmowa() && !ustawienia.darmowePaczki.includes(id)

type Limit = { data: string; gry: number }

/** Ile gier zostało dziś w wersji darmowej. Wyścig dnia się nie liczy. */
export function ileGierZostalo(): number {
  if (!czyDarmowa()) return Infinity
  const limit = czytajJson<Limit>('limit')
  return Math.max(0, GRY_DZIENNIE - (limit?.data === dzisiaj() ? limit.gry : 0))
}

/** Gra zużywa limit dopiero po pierwszej odpowiedzi, więc wejście i wyjście nic nie kosztuje. */
export function zuzyjGre() {
  if (czyDarmowa()) zapisz('limit', JSON.stringify({ data: dzisiaj(), gry: GRY_DZIENNIE - ileGierZostalo() + 1 } satisfies Limit))
}

/** Tylko do testów: od razu zużywa cały limit albo go odnawia. */
export const ustawZuzyte = (gry: number) => zapisz('limit', JSON.stringify({ data: dzisiaj(), gry } satisfies Limit))

/** „1 gra”, „2 gry”, „5 gier” */
export const ileGier = (n: number) => `${n} ${n === 1 ? 'gra' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'gry' : 'gier'}`
