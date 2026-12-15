// Krok 1: dla każdego auta szuka w Wikimedia Commons kandydatów na zdjęcie i zapisuje ich do pliku.
// Użycie: node skrypty/szukaj-zdjec.mjs wynik.json [id-auta ...]
// Wybrane zdjęcia wpisuje się do skrypty/zdjecia.json, a potem `npm run pobierz-zdjecia`.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { INFO, opis, wolnaLicencja, zapytaj } from './commons.mjs'

const [plik, ...tylko] = process.argv.slice(2)
const folder = new URL('../src/dane/paczki/', import.meta.url)
const wybor = JSON.parse(readFileSync(new URL('./zdjecia.json', import.meta.url), 'utf8'))
const auta = readdirSync(folder).flatMap((f) => JSON.parse(readFileSync(new URL(f, folder), 'utf8')).auta)

const ZLE = /interior|innenraum|cockpit|dashboard|engine|motor\b|logo|badge|emblem|wheel|felge|rear|heck|hinten|back|arri[eè]re|detail|toy|model car|1[:-](18|24|43|64)|police|polizei|policja|rally|race|racing|crash|wreck|drawing|diagram|stamp|seat|trunk|boot|headlight|taillight|chassis|key/i
const DOBRE = /front|side|seite|profil|3.4|IAA|genf|geneva|1X7A|DSC|IMG/i

// Boki i 3/4 z przodu, auto w całości: tego nie widać w danych, więc punkty dają tylko wskazówki z nazwy i kształtu.
function ocena(z, miejsce) {
  const proporcje = z.szer / z.wys
  return -miejsce * 0.35 - (ZLE.test(z.tytul) ? 8 : 0) + (DOBRE.test(z.tytul) ? 2 : 0) + (proporcje > 1.25 && proporcje < 2.1 ? 3 : -4) + (z.szer >= 1600 ? 1 : 0)
}

// Istniejący plik jest uzupełniany, więc przerwane szukanie można wznowić.
const wyniki = existsSync(plik) ? JSON.parse(readFileSync(plik, 'utf8')) : {}
for (const a of auta) {
  if (tylko.length ? !tylko.includes(a.id) : wyniki[a.id]) continue
  const { kategorie = [], szukaj = `${a.marka} ${a.model}` } = wybor[a.id] ?? {}
  const znalezione = new Map()
  const dodaj = (dane) =>
    (dane.query?.pages ?? [])
      .sort((x, y) => (x.index ?? 0) - (y.index ?? 0))
      .forEach((s, i) => {
        const z = opis(s)
        if (!z || !wolnaLicencja(z.licencja) || !/jpeg|png|webp/.test(z.mime) || z.szer < 800 || znalezione.has(z.tytul)) return
        znalezione.set(z.tytul, { ...z, ocena: ocena(z, dane.query.pages[0].index ? i : 0) })
      })
  const dobre = () => [...znalezione.values()].filter((z) => z.ocena > 0).length
  const zKategorii = async (nazwa) => dodaj(await zapytaj({ generator: 'categorymembers', gcmtitle: `Category:${nazwa}`, gcmtype: 'file', gcmlimit: '50', iiurlwidth: '330', ...INFO }))

  // Kategorie są pewniejsze od wyszukiwarki, bo rozróżniają generacje. Zaglądamy też do kilku podkategorii.
  for (const nazwa of kategorie) {
    if (dobre() >= 12) break
    await zKategorii(nazwa)
    if (dobre() >= 12) continue
    const pod = await zapytaj({ list: 'categorymembers', cmtitle: `Category:${nazwa}`, cmtype: 'subcat', cmlimit: '100' })
    const nazwy = pod.query.categorymembers.map((k) => k.title.slice(9)).filter((n) => !ZLE.test(n))
    for (const n of nazwy.sort((x, y) => DOBRE.test(y) - DOBRE.test(x)).slice(0, 4)) if (dobre() < 12) await zKategorii(n)
  }
  for (const haslo of [szukaj].flat()) {
    if (dobre() >= 4) break
    // Wyszukiwarka bywa przeciążona. Auto zostaje wtedy z tym, co dały kategorie, i trafia do ponowienia.
    try {
      dodaj(await zapytaj({ generator: 'search', gsrsearch: `${haslo} filetype:bitmap`, gsrnamespace: '6', gsrlimit: '40', iiurlwidth: '330', ...INFO }))
    } catch (blad) {
      console.log(`PONÓW ${a.id}: ${blad.message}`)
    }
  }
  wyniki[a.id] = [...znalezione.values()].sort((x, y) => y.ocena - x.ocena).slice(0, 12)
  console.log(a.id, wyniki[a.id].length)
  writeFileSync(plik, JSON.stringify(wyniki, null, 1))
}
