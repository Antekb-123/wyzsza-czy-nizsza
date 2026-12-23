// Rysuje ikony aplikacji i obrazek podglądu linku z tych samych rysunków, których używa gra.
// Uruchom po zmianie wyglądu Malucha albo miasta: npm run rysuj-ikony
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { inflateSync } from 'node:zlib'
import sharp from 'sharp'
import { createServer } from 'vite'

const plik = (sciezka) => fileURLToPath(new URL(`../${sciezka}`, import.meta.url))

// Vite tylko tłumaczy pliki .ts gry, żeby dało się ich użyć tutaj.
const vite = await createServer({ configFile: false, root: plik('.'), appType: 'custom', logLevel: 'error', server: { middlewareMode: true, ws: false } })
const { SEZON } = await vite.ssrLoadModule('/src/swiat/sezon.ts')
// Ikona i podgląd są na cały rok, więc bez śniegu i czapki.
Object.assign(SEZON, { opady: null, czapka: null, zaspy: false, lampki: false })
const { narysujMalucha } = await vite.ssrLoadModule('/src/swiat/maluch.ts')
const { WARSTWY } = await vite.ssrLoadModule('/src/swiat/miasto.ts')
await vite.close()

/** Udaje płótno: zamiast malować, zbiera prostokąty SVG. */
function plotno() {
  const prostokaty = []
  return {
    fillStyle: '',
    clearRect() {},
    fillRect(x, y, w, h) {
      if (w > 0 && h > 0) prostokaty.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${this.fillStyle}"/>`)
    },
    grupa: (x = 0, y = 0) => `<g transform="translate(${x} ${y})">${prostokaty.join('')}</g>`,
  }
}
const maluch = (mina, x, y) => {
  const ctx = plotno()
  narysujMalucha(ctx, mina)
  return ctx.grupa(x, y)
}
const p = (x, y, w, h, kolor) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${kolor}"/>`
const svg = (w, h, tresc, dodatki = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"${dodatki} shape-rendering="crispEdges">${tresc}</svg>`

// --- Ikona: Maluch na torze w nocy. `n` = ile pikseli rysunku ma bok.
function ikona(n) {
  const x = (n - 30) / 2
  const y = Math.round((n - 22) / 2) - 9 // auto zajmuje w rysunku wiersze 10–31
  const tor = y + 28
  const gwiazdy = [[0.1, 0.16], [0.3, 0.07], [0.62, 0.12], [0.9, 0.3], [0.05, 0.42], [0.82, 0.08]]
  return (
    p(0, 0, n, n, '#171347') + p(0, Math.round(n * 0.45), n, n, '#33205f') + p(0, Math.round(n * 0.66), n, n, '#67306f') +
    gwiazdy.map(([gx, gy]) => p(Math.round(gx * n), Math.round(gy * n), 1, 1, '#dfe5ff')).join('') +
    p(0, tor, n, n, '#2b2748') + p(0, tor, n, 1, '#8d8fb8') +
    maluch('czeka', x, y)
  )
}
/** Powiększa rysunek o całkowitą liczbę razy (żeby piksele były równe) i przycina do rozmiaru. */
async function zapiszIkone(nazwa, bok, n) {
  const razem = n * Math.ceil(bok / n)
  const brzeg = Math.floor((razem - bok) / 2)
  const duza = await sharp(Buffer.from(svg(n, n, ikona(n), ` width="${razem}" height="${razem}"`))).png().toBuffer()
  await sharp(duza).extract({ left: brzeg, top: brzeg, width: bok, height: bok }).flatten({ background: '#171347' }).png({ palette: true }).toFile(plik(`public/ikony/${nazwa}`))
}
await zapiszIkone('ikona-192.png', 192, 32)
await zapiszIkone('ikona-512.png', 512, 32)
await zapiszIkone('apple-touch-icon.png', 180, 36)
await zapiszIkone('ikona-maskable-512.png', 512, 44) // Android przycina brzegi, więc auto jest mniejsze
writeFileSync(plik('public/favicon.svg'), svg(32, 32, ikona(32)))

// --- Podgląd linku 1200×630: piksel rysunku to 5 prawdziwych.
const SKALA = 5
/** Auta są dwa razy większe od reszty rysunku, żeby było je widać na małym podglądzie. */
const razy2 = (tresc, x, y) => `<g transform="translate(${x} ${y}) scale(2)">${tresc}</g>`
const [W, H] = [240, 126]
const TOR = 92

/** Zmyślone czerwone auto sportowe, przeciwnik Malucha. 40×17 pikseli. */
const sportowe = (x, y) =>
  `<g transform="translate(${x} ${y})">${[
    [11, 0, 18, 1, '#ff7a7a'], [9, 1, 22, 2, '#e8243c'], [8, 3, 24, 3, '#2b2a5e'], [10, 3, 6, 2, '#7fd4ff'], [4, 6, 32, 2, '#ff4d5e'],
    [5, 4, 3, 2, '#a8142a'], [32, 4, 3, 2, '#a8142a'], [1, 8, 38, 5, '#e8243c'], [1, 8, 38, 1, '#ff7a7a'], [1, 12, 38, 2, '#a8142a'],
    [4, 8, 8, 4, '#5b0a18'], [28, 8, 8, 4, '#5b0a18'], [5, 9, 6, 3, '#ffffff'], [29, 9, 6, 3, '#ffffff'], [7, 9, 3, 3, '#1a1430'], [31, 9, 3, 3, '#1a1430'],
    [5, 8, 7, 1, '#a8142a'], [28, 8, 7, 1, '#a8142a'], [14, 10, 12, 3, '#1a1430'], [15, 11, 10, 1, '#3d3370'], [2, 14, 7, 3, '#15122a'], [31, 14, 7, 3, '#15122a'], [9, 13, 22, 1, '#15122a'],
  ].map((r) => p(...r)).join('')}</g>`

const tablica = (x, y, w, h) =>
  p(x - 1, y - 1, w + 2, h + 2, '#6b6a98') + p(x - 1, y - 1, w + 1, h + 1, '#cfd6ee') + p(x, y, w, h, '#17132f')

const swiat = WARSTWY.map((rysuj) => {
  const ctx = plotno()
  rysuj(ctx, W, H, TOR)
  return ctx.grupa()
}).join('')
const swiatla = p(110, 63, 20, 8, '#3d3370') + p(111, 64, 18, 6, '#05030c') + p(112, 65, 4, 4, '#ffc22e') + p(118, 65, 4, 4, '#ffc22e') + p(124, 65, 4, 4, '#35e06f') + p(119, 71, 2, 22, '#565488')
const scena = svg(
  W, H,
  swiat + p(50, 7, 140, 48, '#6b5bb8') + p(51, 8, 139, 47, '#2e2560') + p(51, 8, 138, 46, '#120d2b') + swiatla +
    tablica(32, 59, 42, 16) + tablica(166, 59, 42, 16) + razy2(maluch('cieszy', 0, 0), 23, 58) + razy2(sportowe(0, 0), 147, 87),
  ` width="${W * SKALA}" height="${H * SKALA}"`,
)

/**
 * Czyta kształty liter prosto z pliku .woff. Sharp używa tylko czcionek z systemu, a tej tam nie ma.
 * Wystarcza dla czcionki pikselowej: same proste krawędzie.
 */
function czcionka(sciezka) {
  const we = readFileSync(sciezka)
  const tabele = {}
  for (let i = 0; i < we.readUInt16BE(12); i++) {
    const w = 44 + i * 20
    const [poczatek, spakowana, pelna] = [4, 8, 12].map((o) => we.readUInt32BE(w + o))
    const surowa = we.subarray(poczatek, poczatek + spakowana)
    tabele[we.toString('latin1', w, w + 4)] = spakowana < pelna ? inflateSync(surowa) : surowa
  }
  const { head, hhea, hmtx, loca, glyf, cmap } = tabele
  const miejsce = (n) => (head.readInt16BE(50) ? loca.readUInt32BE(n * 4) : loca.readUInt16BE(n * 2) * 2)

  // znak → numer kształtu (cmap w formacie 4)
  const numery = new Map()
  for (let i = 0; i < cmap.readUInt16BE(2); i++) {
    const t = cmap.subarray(cmap.readUInt32BE(8 + i * 8))
    if (t.readUInt16BE(0) !== 4) continue
    const x2 = t.readUInt16BE(6)
    for (let j = 0; j < x2; j += 2) {
      const koniec = t.readUInt16BE(14 + j)
      const start = t.readUInt16BE(16 + x2 + j)
      const zakres = 16 + 3 * x2 + j
      for (let z = start; z <= koniec && z < 0xffff; z++) {
        const skok = t.readUInt16BE(zakres)
        const n = skok ? t.readUInt16BE(zakres + skok + (z - start) * 2) : z
        if (n) numery.set(z, (n + t.readInt16BE(16 + 2 * x2 + j)) & 0xffff)
      }
    }
  }

  function kontury(n) {
    if (miejsce(n) === miejsce(n + 1)) return []
    const g = glyf.subarray(miejsce(n))
    const ile = g.readInt16BE(0)
    let o = 10
    if (ile < 0) {
      // litera złożona z innych, np. Z i kropka
      const wynik = []
      for (let flagi = 0x20; flagi & 0x20; ) {
        flagi = g.readUInt16BE(o)
        if (flagi & 0xc8) throw new Error('Nieobsługiwany kształt litery')
        const slowa = flagi & 1
        const [dx, dy] = slowa ? [g.readInt16BE(o + 4), g.readInt16BE(o + 6)] : [g.readInt8(o + 4), g.readInt8(o + 5)]
        wynik.push(...kontury(g.readUInt16BE(o + 2)).map((k) => k.map(([x, y]) => [x + dx, y + dy])))
        o += slowa ? 8 : 6
      }
      return wynik
    }
    const konce = Array.from({ length: ile }, (_, i) => g.readUInt16BE(o + i * 2))
    o += ile * 2
    o += 2 + g.readUInt16BE(o)
    const punkty = konce.at(-1) + 1
    const flagi = []
    while (flagi.length < punkty) {
      const f = g[o++]
      flagi.push(f)
      if (f & 8) for (let ile = g[o++]; ile > 0; ile--) flagi.push(f)
    }
    const os = (krotka, taSama) => {
      let v = 0
      return flagi.map((f) => {
        if (f & krotka) v += f & taSama ? g[o++] : -g[o++]
        else if (!(f & taSama)) {
          v += g.readInt16BE(o)
          o += 2
        }
        return v
      })
    }
    const xs = os(2, 16)
    const ys = os(4, 32)
    return konce.map((k, i) => xs.slice(i ? konce[i - 1] + 1 : 0, k + 1).map((x, j) => [x, ys[(i ? konce[i - 1] + 1 : 0) + j]]))
  }
  return {
    ma: (znak) => numery.has(znak.codePointAt(0)),
    em: head.readUInt16BE(18),
    litera(znak) {
      const n = numery.get(znak.codePointAt(0))
      return { kontury: kontury(n), szer: hmtx.readUInt16BE(Math.min(n, hhea.readUInt16BE(34) - 1) * 4) }
    },
  }
}
// Polskie litery są w osobnym pliku.
const czcionki = ['latin', 'latin-ext'].map((z) => czcionka(plik(`node_modules/@fontsource/jersey-25/files/jersey-25-${z}-400-normal.woff`)))

/** Napis pikselową czcionką gry, wyśrodkowany w poziomie na x. `y` to linia, na której stoją litery. */
function napis(tekst, rozmiar, kolor, x, y, neon) {
  let szer = 0
  let d = ''
  for (const znak of tekst) {
    const c = czcionki.find((c) => c.ma(znak))
    if (!c) throw new Error(`Brak znaku ${znak} w czcionce`)
    const { kontury, szer: krok } = c.litera(znak)
    const s = rozmiar / c.em
    d += kontury.map((k) => `M${k.map(([a, b]) => `${(szer + a * s).toFixed(1)} ${(-b * s).toFixed(1)}`).join('L')}Z`).join('')
    szer += krok * s
  }
  const litery = (reszta) => `<path d="${d}" transform="translate(${x - szer / 2} ${y})" ${reszta}/>`
  const obrys = `fill="${neon}" stroke="${neon}" stroke-width="8"`
  return (neon ? litery(`${obrys} filter="url(#poswiata)"`) + litery(obrys) : '') + litery(`fill="${kolor}"`)
}
const napisy = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><filter id="poswiata" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>${[
  napis('WYŻSZA', 134, '#ffe3f1', 600, 150, '#ff2f92'),
  napis('CZY NIŻSZA', 134, '#e2fbff', 600, 256, '#0a9fd0'),
  napis('23 KM', 84, '#ffb02e', 265, 361),
  napis('? KM', 84, '#ffb02e', 935, 361),
].join('')}</svg>`

await sharp(Buffer.from(scena))
  .composite([{ input: Buffer.from(napisy) }])
  .flatten({ background: '#0b0b2b' })
  .png({ palette: true, colours: 256, dither: 0 })
  .toFile(plik('public/podglad.png'))
