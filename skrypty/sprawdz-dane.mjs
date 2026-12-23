// Uruchom: npm run sprawdz-dane
// Szuka błędów w paczkach aut i zapisuje wartości czekające na sprawdzenie do pliku DO_SPRAWDZENIA.md.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { wolnaLicencja } from './commons.mjs'

const PACZKI = ['ulice', 'klasyki', 'super', 'prl', 'elektryki', 'rajdy']
const licznik = Object.fromEntries(PACZKI.map((p) => [p, 0]))
const widziane = new Set() // wspólne dla wszystkich plików
const folder = new URL('../src/dane/paczki/', import.meta.url)
const POLA = { moc: [5, 2500], przyspieszenie: [1.5, 60], vmax: [40, 500], masa: [300, 3500], cena: [30000, 30000000], rok: [1885, 2030] }
const ETYKIETY = { moc: 'KM', przyspieszenie: 's do 100 km/h', vmax: 'km/h', masa: 'kg', cena: 'zł', rok: '(rok premiery)' }
let bledy = 0
let lista = '# Do sprawdzenia\n\nGra pomija te wartości. Po sprawdzeniu popraw liczbę i usuń nazwę pola z `do_sprawdzenia` przy aucie.\n'
const blad = (tekst) => {
  bledy++
  console.log('BŁĄD  ' + tekst)
}

for (const plik of readdirSync(folder).filter((p) => p.endsWith('.json'))) {
  const { auta } = JSON.parse(readFileSync(new URL(plik, folder), 'utf8'))
  const doSprawdzenia = []
  console.log(`\n${plik}: ${auta.length} aut`)

  for (const a of auta) {
    const nazwa = `${a.marka} ${a.model}`
    if (widziane.has(nazwa) || widziane.has(a.id)) blad(`${nazwa}: powtórzona nazwa albo id`)
    widziane.add(nazwa).add(a.id)
    for (const p of a.paczki) if (p in licznik) licznik[p]++
      else blad(`${nazwa}: nieznana paczka „${p}”`)
    if (a.od !== undefined && !/^\d{4}-\d\d-\d\d$/.test(a.od)) blad(`${nazwa}: pole „od” ma być datą, np. 2027-01-01`)
    if (!a.rok) blad(`${nazwa}: brak roku`)
    if (a.cena !== null && !a.cena_zrodlo) blad(`${nazwa}: cena bez źródła`)
    for (const pole of a.do_sprawdzenia) if (!(pole in POLA)) blad(`${nazwa}: nieznane pole „${pole}” w do_sprawdzenia`)

    const z = a.zdjecie
    if (z === undefined) blad(`${nazwa}: brak pola „zdjecie” (może być null)`)
    if (z && !existsSync(new URL(`../public/auta/${z.plik}`, import.meta.url))) blad(`${nazwa}: nie ma pliku public/auta/${z.plik}`)
    if (z && !['commons', 'wlasne'].includes(z.zrodlo)) blad(`${nazwa}: zdjecie.zrodlo to „commons” albo „wlasne”`)
    if (z?.zrodlo === 'commons' && !(z.autor && wolnaLicencja(z.licencja) && z.link.startsWith('https://commons.wikimedia.org/')))
      blad(`${nazwa}: zdjęcie z Commons musi mieć autora, wolną licencję i link`)
    const k = a.kadr
    if (z && !k) blad(`${nazwa}: brak pola „kadr”, np. {"x": 50, "y": 50, "zoom": 1}`)
    if (k && !(k.x >= 0 && k.x <= 100 && k.y >= 0 && k.y <= 100 && k.zoom >= 0.4 && k.zoom <= 4)) blad(`${nazwa}: dziwny kadr ${JSON.stringify(k)}`)
    if (a.ciekawostka !== undefined && !/^\S.{10,118}\.$/.test(a.ciekawostka))
      blad(`${nazwa}: ciekawostka ma być jednym krótkim zdaniem z kropką`)

    for (const [pole, [min, max]] of Object.entries(POLA)) {
      const w = a[pole]
      if (w === null) continue
      if (w === undefined) blad(`${nazwa}: brak pola „${pole}”`)
      if (typeof w !== 'number' || w < min || w > max) blad(`${nazwa}: dziwna wartość ${pole} = ${w}`)
      // Np. „LP 700-4” zdradza moc 700 KM.
      if (pole !== 'przyspieszenie' && `${a.model} ${a.wersja}`.split(/[^0-9]+/).includes(String(w)))
        blad(`${nazwa} (${a.wersja}): nazwa zdradza ${pole} = ${w}`)
    }
    const niepewne = a.do_sprawdzenia.map((pole) => `${a[pole]} ${ETYKIETY[pole]}`)
    if (niepewne.length > 0) doSprawdzenia.push(`**${nazwa}** ${a.wersja}: ${niepewne.join(', ')}`)
  }

  for (const pole of Object.keys(POLA))
    console.log(`  ${pole}: ${auta.filter((a) => a[pole] !== null && !a.do_sprawdzenia.includes(pole)).length} aut w grze`)
  console.log(`  zdjęcie: ${auta.filter((a) => a.zdjecie).length} aut`)
  console.log(`  ciekawostka: ${auta.filter((a) => a.ciekawostka).length} aut`)
  console.log(`  do sprawdzenia: ${doSprawdzenia.length} aut`)
  lista += `\n## ${plik}\n\n${doSprawdzenia.map((d) => `- [ ] ${d}`).join('\n')}\n`
}

console.log('\nPaczki:')
for (const [p, ile] of Object.entries(licznik)) {
  console.log(`  ${p}: ${ile} aut`)
  if (ile < 25) blad(`Paczka „${p}” ma mniej niż 25 aut`)
}

writeFileSync(new URL('../DO_SPRAWDZENIA.md', import.meta.url), lista)
console.log(bledy ? `\nZnalezione błędy: ${bledy}` : '\nBrak błędów.')
process.exit(bledy ? 1 : 0)
