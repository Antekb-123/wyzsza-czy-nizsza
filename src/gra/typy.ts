// Wartości, które gra może porównywać. Każda to nazwa pola w pliku JSON.
export type PoleLiczbowe = 'moc' | 'przyspieszenie' | 'vmax' | 'cena' | 'rok' | 'masa'

export type IdPaczki = 'wszystkie' | 'ulice' | 'klasyki' | 'super' | 'prl' | 'elektryki' | 'rajdy'

// `plik` leży w folderze public/auta. Zdjęcie „wlasne” (np. render) nie ma podpisu z licencją.
// `proporcje` = szerokość / wysokość, `do_wymiany` = co jest nie tak ze zdjęciem.
// `szerokosc` = szerokość większej wersji z folderu public/auta/duze (brak = jest tylko jedna wersja).
type Plik = { plik: string; proporcje?: number; szerokosc?: number; do_wymiany?: string }
export type Zdjecie = Plik &
  ({ zrodlo: 'commons'; autor: string; licencja: string; licencjaLink: string | null; link: string } | { zrodlo: 'wlasne' })

// Środek auta na zdjęciu (w procentach) i przybliżenie. Najłatwiej ustawić w narzędziu ?kadrowanie=1.
export type Kadr = { x: number; y: number; zoom: number; niepewny?: true }

export type Auto = {
  id: string
  marka: string
  model: string
  wersja: string
  segment: string
  paczki: IdPaczki[] // w których paczkach tematycznych gra; puste = tylko „Wszystkie”
  od?: string // od tego dnia auto gra w Wyścigu dnia; bez tego nowe auto zmieniłoby pary w minionych wyścigach
  rok: number // premiera generacji, a przy „po liftingu” rok liftingu
  moc: number | null // KM
  przyspieszenie: number | null // sekundy 0–100 km/h
  vmax: number | null // km/h
  masa: number | null // kg, auto gotowe do jazdy, bez pasażerów
  cena: number | null // PLN
  cena_zrodlo: string | null // skąd jest cena i z kiedy
  zdjecie: Zdjecie | null
  kadr?: Kadr
  do_sprawdzenia: string[] // nazwy pól, których gra ma na razie nie używać
  ciekawostka?: string // jedno pewne zdanie, pokazywane po grze; nie ma pewności = nie ma pola
}

export type Paczka = { id: IdPaczki; nazwa: string; opis: string; ikona: string; kolor: string; auta: Auto[] }

export type Odpowiedz = 'wiecej' | 'mniej'
