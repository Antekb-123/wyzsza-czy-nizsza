// Wartości, które gra może porównywać. Każda to nazwa pola w pliku JSON.
export type PoleLiczbowe = 'moc' | 'przyspieszenie' | 'vmax' | 'cena' | 'rok' | 'masa'

export type IdPaczki = 'wszystkie' | 'ulice' | 'klasyki' | 'super' | 'prl' | 'elektryki'

// `plik` leży w folderze public/auta. Zdjęcie „wlasne” (np. render) nie ma podpisu z licencją.
export type Zdjecie =
  | { zrodlo: 'commons'; plik: string; autor: string; licencja: string; licencjaLink: string | null; link: string }
  | { zrodlo: 'wlasne'; plik: string }

export type Auto = {
  id: string
  marka: string
  model: string
  wersja: string
  segment: string
  paczki: IdPaczki[] // w których paczkach tematycznych gra; puste = tylko „Wszystkie”
  rok: number // premiera generacji, a przy „po liftingu” rok liftingu
  moc: number | null // KM
  przyspieszenie: number | null // sekundy 0–100 km/h
  vmax: number | null // km/h
  masa: number | null // kg, auto gotowe do jazdy, bez pasażerów
  cena: number | null // PLN
  cena_zrodlo: string | null // skąd jest cena i z kiedy
  zdjecie: Zdjecie | null
  do_sprawdzenia: string[] // nazwy pól, których gra ma na razie nie używać
  ciekawostka?: string // jedno pewne zdanie, pokazywane po grze; nie ma pewności = nie ma pola
}

export type Paczka = { id: IdPaczki; nazwa: string; auta: Auto[] }

export type Odpowiedz = 'wiecej' | 'mniej'
