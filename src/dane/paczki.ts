import type { Auto, IdPaczki, Paczka } from '../gra/typy'
import elektryki from './paczki/elektryki.json'
import klasyki from './paczki/klasyki.json'
import podstawowa from './paczki/podstawowa.json'
import prl from './paczki/prl.json'

// Pliki służą tylko do porządku. O tym, w których paczkach gra auto, decyduje jego pole „paczki”.
// Poprawność danych sprawdza `npm run sprawdz-dane`.
const PLIKI = [podstawowa, klasyki, prl, elektryki] as unknown as { auta: Auto[] }[]
export const AUTA = PLIKI.flatMap((plik) => plik.auta)

const paczka = (id: IdPaczki, nazwa: string): Paczka => ({
  id,
  nazwa,
  auta: AUTA.filter((a) => a.paczki.includes(id)),
})

// Nowa paczka = nowy wpis tutaj i jej id w polu „paczki” przy autach.
export const PACZKI: Paczka[] = [
  { id: 'wszystkie', nazwa: 'Wszystkie', auta: AUTA },
  paczka('ulice', 'Z polskich ulic'),
  paczka('klasyki', 'Klasyki'),
  paczka('super', 'Supersamochody'),
  paczka('prl', 'Auta z PRL'),
  paczka('elektryki', 'Elektryki'),
]
