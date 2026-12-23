import type { Auto, IdPaczki, Paczka } from '../gra/typy'
import elektryki from './paczki/elektryki.json'
import klasyki from './paczki/klasyki.json'
import podstawowa from './paczki/podstawowa.json'
import prl from './paczki/prl.json'
import rajdy from './paczki/rajdy.json'

// Nowe auta dopisuj na końcu ostatniego pliku: kolejność to numery w garażu i losowanie Wyścigu dnia.
// Pliki służą tylko do porządku. O tym, w których paczkach gra auto, decyduje jego pole „paczki”.
// Poprawność danych sprawdza `npm run sprawdz-dane`.
const PLIKI = [podstawowa, klasyki, prl, elektryki, rajdy] as unknown as { auta: Auto[] }[]
export const AUTA = PLIKI.flatMap((plik) => plik.auta)

const paczka = (id: IdPaczki, nazwa: string, opis: string, kolor: string, ikona: string): Paczka => ({
  id,
  nazwa,
  opis,
  kolor,
  ikona,
  auta: id === 'wszystkie' ? AUTA : AUTA.filter((a) => a.paczki.includes(id)),
})

// Nowa paczka = nowy wpis tutaj i jej id w polu „paczki” przy autach. Ikona to kształt w kwadracie 16×16.
export const PACZKI: Paczka[] = [
  paczka('wszystkie', 'Wszystkie', 'Cała baza, od Malucha po Bugatti', '#ffd23f', 'M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z'),
  paczka('ulice', 'Z polskich ulic', 'Auta, które mijasz codziennie', '#6cc5ff', 'M4 3h8v1h1v3h2v6h-2v2h-3v-2H6v2H3v-2H1V7h2V4h1zM5 5v2h6V5zM3 9v2h2V9zM11 9v2h2V9z'),
  paczka('klasyki', 'Klasyki', 'Legendy, które zna każdy fan', '#c9b0ff', 'M5 1h6v1h2v2h1v2h1v4h-1v2h-1v2h-2v1H5v-1H3v-2H2v-2H1V6h1V4h1V2h2zM7 3v4H3v2h4v4h2V9h4V7H9V3z'),
  paczka('prl', 'PRL', 'Maluch, Polonez i sąsiedzi z bloku wschodniego', '#ff8f88', 'M2 1h12v14h-4v-3H6v3H2zM4 3v2h2V3zM7 3v2h2V3zM10 3v2h2V3zM4 7v2h2V7zM7 7v2h2V7zM10 7v2h2V7z'),
  paczka('super', 'Supersamochody', 'Najszybsze auta świata', '#ff8ad0', 'M8 0h2v5h4v2h-1v2h-1v1h-1v2h-1v1H9v3H7v-5H2V9h1V7h1V6h1V4h1V3h1V1h1z'),
  paczka('elektryki', 'Elektryki', 'Bez silnika spalinowego', '#4ade80', 'M4 0h2v4h4V0h2v4h2v5h-1v2h-2v1H9v4H7v-4H5v-1H3V9H2V4h2z'),
  paczka('rajdy', 'Legendy rajdów', 'Drogowe wersje aut z odcinków specjalnych', '#ff9f1c', 'M2 0h2v1h11v9H4v6H2zM4 3v2h2V3zM8 3v2h2V3zM12 3v2h2V3zM6 5v2h2V5zM10 5v2h2V5zM4 7v2h2V7zM8 7v2h2V7zM12 7v2h2V7z'),
]
