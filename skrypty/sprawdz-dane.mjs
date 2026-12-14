// Uruchom: npm run sprawdz-dane
// Szuka błędów w paczkach aut i wypisuje wartości czekające na sprawdzenie.
import { readdirSync, readFileSync } from 'node:fs'

const folder = new URL('../src/dane/paczki/', import.meta.url)
const POLA = { moc: [5, 2500], przyspieszenie: [1.5, 60], vmax: [40, 500], cena: [30000, 30000000], rok: [1885, 2030] }
const ETYKIETY = { moc: 'KM', przyspieszenie: 's do 100 km/h', vmax: 'km/h', cena: 'zł', rok: '(rok premiery)' }
let bledy = 0
const blad = (tekst) => {
  bledy++
  console.log('BŁĄD  ' + tekst)
}

for (const plik of readdirSync(folder).filter((p) => p.endsWith('.json'))) {
  const { auta } = JSON.parse(readFileSync(new URL(plik, folder), 'utf8'))
  const widziane = new Set()
  const doSprawdzenia = []
  console.log(`\n${plik}: ${auta.length} aut`)

  for (const a of auta) {
    const nazwa = `${a.marka} ${a.model}`
    if (widziane.has(nazwa) || widziane.has(a.id)) blad(`${nazwa}: powtórzona nazwa albo id`)
    widziane.add(nazwa).add(a.id)
    if (!a.rok) blad(`${nazwa}: brak roku`)
    if (a.cena !== null && !a.cena_zrodlo) blad(`${nazwa}: cena bez źródła`)
    for (const pole of a.do_sprawdzenia) if (!(pole in POLA)) blad(`${nazwa}: nieznane pole „${pole}” w do_sprawdzenia`)

    if (a.ciekawostka !== undefined && !/^\S.{10,118}\.$/.test(a.ciekawostka))
      blad(`${nazwa}: ciekawostka ma być jednym krótkim zdaniem z kropką`)

    for (const [pole, [min, max]] of Object.entries(POLA)) {
      const w = a[pole]
      if (w === null) continue
      if (typeof w !== 'number' || w < min || w > max) blad(`${nazwa}: dziwna wartość ${pole} = ${w}`)
      // Np. „LP 700-4” zdradza moc 700 KM.
      if (pole !== 'przyspieszenie' && `${a.model} ${a.wersja}`.split(/[^0-9]+/).includes(String(w)))
        blad(`${nazwa} (${a.wersja}): nazwa zdradza ${pole} = ${w}`)
      if (a.do_sprawdzenia.includes(pole)) doSprawdzenia.push(`${nazwa} ${a.wersja}: ${w} ${ETYKIETY[pole]}`)
    }
  }

  for (const pole of Object.keys(POLA))
    console.log(`  ${pole}: ${auta.filter((a) => a[pole] !== null && !a.do_sprawdzenia.includes(pole)).length} aut w grze`)
  console.log(`  ciekawostka: ${auta.filter((a) => a.ciekawostka).length} aut`)
  console.log(`\nDo sprawdzenia (${doSprawdzenia.length}), gra na razie pomija te wartości:`)
  doSprawdzenia.forEach((d) => console.log('  - ' + d))
}

console.log(bledy ? `\nZnalezione błędy: ${bledy}` : '\nBrak błędów.')
process.exit(bledy ? 1 : 0)
