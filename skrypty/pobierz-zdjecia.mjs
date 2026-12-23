// Krok 2: pobiera zdjęcia wybrane w skrypty/zdjecia.json, zapisuje je jako WebP w dwóch rozmiarach
// (800 px i do 1600 px na ekrany Retina) i dopisuje do aut plik, autora, licencję i link do oryginału.
// Użycie: npm run pobierz-zdjecia
//
// Własny render: wrzuć plik do public/auta i wpisz przy aucie "zdjecie": { "zrodlo": "wlasne", "plik": "nazwa.webp" }.
// Skrypt nigdy nie nadpisuje zdjęć „wlasne”.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { INFO, opis, pobierz, wolnaLicencja, zapytaj } from './commons.mjs'

const folder = new URL('../src/dane/paczki/', import.meta.url)
const zdjecia = new URL('../public/auta/', import.meta.url)
mkdirSync(new URL('duze/', zdjecia), { recursive: true })
const wybor = JSON.parse(readFileSync(new URL('./zdjecia.json', import.meta.url), 'utf8'))
const pliki = readdirSync(folder).map((f) => ({ url: new URL(f, folder), tekst: readFileSync(new URL(f, folder), 'utf8') }))
const auta = pliki.flatMap((p) => JSON.parse(p.tekst).auta)

// Po 50 tytułów naraz, żeby nie męczyć API.
const tytuly = [...new Set(auta.map((a) => wybor[a.id]?.plik).filter(Boolean))]
const info = new Map()
for (let i = 0; i < tytuly.length; i += 50) {
  const dane = await zapytaj({ titles: tytuly.slice(i, i + 50).join('|'), iiurlwidth: '1920', ...INFO })
  for (const s of dane.query.pages) info.set(s.title, opis(s))
}

const braki = []
const watpliwe = []
const doWymiany = []
for (const a of auta) {
  const nazwa = `${a.marka} ${a.model} (${a.wersja})`
  if (a.zdjecie?.zrodlo === 'wlasne') continue
  const { plik: tytul, uwaga, do_wymiany } = wybor[a.id] ?? {}
  const z = tytul && info.get(tytul)
  if (tytul && !z) console.log(`BŁĄD  ${nazwa}: nie ma pliku ${tytul}`)
  if (z && !wolnaLicencja(z.licencja)) console.log(`BŁĄD  ${nazwa}: licencja „${z.licencja}” jest niedozwolona`)
  if (z && !z.autor) console.log(`BŁĄD  ${nazwa}: brak autora`)
  const plik = `${a.id}.webp`
  const cel = new URL(plik, zdjecia)
  const duzy = new URL(`duze/${plik}`, zdjecia)
  let zdjecie = null
  let kadr = a.kadr
  if (z && z.autor && wolnaLicencja(z.licencja)) {
    zdjecie = { zrodlo: 'commons', plik, autor: z.autor, licencja: z.licencja, licencjaLink: z.licencjaLink, link: z.link }
    if (a.zdjecie?.link !== z.link) kadr = { x: 50, y: 50, zoom: 1, niepewny: true } // nowe zdjęcie trzeba wykadrować od nowa
    if (!existsSync(cel) || !existsSync(duzy) || a.zdjecie?.link !== z.link) {
      const oryginal = await sharp(Buffer.from(await (await pobierz(z.miniatura)).arrayBuffer())).rotate().toBuffer()
      const zapisz = async (url, width, quality) =>
        writeFileSync(url, await sharp(oryginal).resize({ width, withoutEnlargement: true }).webp({ quality, smartSubsample: true }).toBuffer())
      await zapisz(duzy, 1600, 80)
      await zapisz(cel, 800, 78)
      console.log(nazwa)
      await new Promise((r) => setTimeout(r, 400))
    }
    const { width, height } = await sharp(readFileSync(duzy)).metadata()
    zdjecie.proporcje = Number((width / height).toFixed(3))
    zdjecie.szerokosc = width
    if (do_wymiany) {
      zdjecie.do_wymiany = do_wymiany
      doWymiany.push(`- **${nazwa}**: ${do_wymiany} ([zdjęcie](${z.link}))`)
    }
    if (uwaga) watpliwe.push(`- **${nazwa}**: ${uwaga} ([zdjęcie](${z.link}))`)
  } else {
    for (const url of [cel, duzy]) if (existsSync(url)) rmSync(url)
    braki.push(`- **${nazwa}**${uwaga ? `: ${uwaga}` : ''}`)
  }
  for (const p of pliki) {
    p.tekst = p.tekst.replace(new RegExp(`("id": "${a.id}",[\\s\\S]*?"zdjecie": )(null|\\{[^\\n]*\\})`), (_, przed) => przed + JSON.stringify(zdjecie))
    if (kadr && kadr !== a.kadr) {
      const tekst = `"kadr": {"x": 50, "y": 50, "zoom": 1, "niepewny": true}`
      p.tekst = a.kadr
        ? p.tekst.replace(new RegExp(`("id": "${a.id}",[\\s\\S]*?)"kadr": \\{[^}]*\\}`), (_, przed) => przed + tekst)
        : p.tekst.replace(new RegExp(`("id": "${a.id}",[\\s\\S]*?"zdjecie": \\{[^\\n]*\\},\\n)( *)`), (_, przed, wciecie) => `${przed}${wciecie}${tekst},\n${wciecie}`)
    }
  }
}
for (const p of pliki) writeFileSync(p.url, p.tekst)
writeFileSync(
  new URL('../ZDJECIA_DO_POPRAWY.md', import.meta.url),
  `# Zdjęcia do poprawy\n\n## Auta bez zdjęcia (${braki.length})\n\n${braki.join('\n')}\n\n## Zdjęcia do wymiany (${doWymiany.length})\n\n${doWymiany.join('\n')}\n\n## Zdjęcia wątpliwe (${watpliwe.length})\n\n${watpliwe.join('\n')}\n`,
)
console.log(`Ze zdjęciem: ${auta.length - braki.length}, bez zdjęcia: ${braki.length}, do wymiany: ${doWymiany.length}, wątpliwe: ${watpliwe.length}`)
