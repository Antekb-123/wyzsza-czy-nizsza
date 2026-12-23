// Świat gry: prosta do nocnych wyścigów na obrzeżach miasta.
// Wszystko jest narysowane tutaj, prostokąt po prostokącie. Nie ma żadnych gotowych grafik.
import { pedzel, staleLosowanie } from './piksele'
import { SEZON } from './sezon'

const SNIEG = '#e8efff'

type Warstwa = (ctx: CanvasRenderingContext2D, szer: number, wys: number, ziemia: number) => void // ziemia = wysokość, na której zaczyna się tor

const NIEBO = ['#0b0b2b', '#10103a', '#171347', '#221753', '#33205f', '#4a2768', '#67306f']

const niebo: Warstwa = (ctx, w, _h, ziemia) => {
  const p = pedzel(ctx)
  const los = staleLosowanie(7)
  const pas = ziemia / NIEBO.length
  NIEBO.forEach((kolor, i) => {
    p(0, i * pas, w, pas + 2, kolor)
    // Rzadkie kropki na granicy pasów udają przejście kolorów.
    if (i > 0) for (let y = 0; y < 4; y++) for (let x = y % 2; x < w; x += y < 2 ? 4 : 2) p(x, i * pas - 4 + y, 1, 1, kolor)
  })
  for (let i = 0; i < (w * ziemia) / 130; i++) {
    p(los() * w, los() * ziemia * 0.72, 1, 1, ['#ffffff', '#b9c4ff', '#7a7fc4', '#ffd9f2'][Math.floor(los() * 4)])
  }
  for (let i = 0; i < 5; i++) {
    const x = Math.floor(los() * w)
    const y = Math.floor(los() * ziemia * 0.4)
    p(x - 1, y, 3, 1, '#dfe5ff')
    p(x, y - 1, 1, 3, '#dfe5ff')
  }
  // Księżyc
  const kx = Math.floor(w * 0.8)
  const ky = Math.floor(w > ziemia ? Math.max(12, ziemia * 0.12) : ziemia * 0.4) // na telefonie niżej, żeby nie wchodził pod napisy na górze
  for (let y = -7; y <= 7; y++) {
    const s = Math.floor(Math.sqrt(56 - y * y))
    p(kx - s, ky + y, s * 2, 1, '#ffeecb')
  }
  p(kx - 4, ky - 3, 3, 2, '#e6cfa6')
  p(kx + 1, ky + 2, 4, 3, '#e6cfa6')
  p(kx - 1, ky - 6, 2, 1, '#e6cfa6')
}

const dalekieMiasto: Warstwa = (ctx, w, _h, ziemia) => {
  const p = pedzel(ctx)
  const los = staleLosowanie(21)
  for (let x = -4; x < w; ) {
    const s = 8 + Math.floor(los() * 20)
    const h = 16 + Math.floor(los() * ziemia * 0.2)
    p(x, ziemia - h, s, h, '#2a1a58')
    if (los() < 0.4) p(x + s / 2, ziemia - h - 4, 1, 4, '#2a1a58')
    for (let y = ziemia - h + 3; y < ziemia - 6; y += 4) for (let q = x + 2; q < x + s - 2; q += 4) if (los() < 0.22) p(q, y, 1, 2, '#c58a5e')
    x += s + Math.floor(los() * 4)
  }
}

/** Bloki z wielkiej płyty. Prawie połowa okien się świeci. */
const bloki: Warstwa = (ctx, w, _h, ziemia) => {
  const p = pedzel(ctx)
  const los = staleLosowanie(5)
  for (let x = -6; x < w; ) {
    const wiezowiec = los() < 0.35
    const s = wiezowiec ? 20 : 36 + Math.floor(los() * 4) * 8
    const dach = Math.floor(ziemia - (wiezowiec ? ziemia * 0.36 + los() * 14 : ziemia * 0.17 + los() * ziemia * 0.12))
    p(x, dach, s, ziemia - dach, '#1b1640')
    p(x, dach, s, 2, SEZON.zaspy ? '#8f9cd0' : '#3a2d6e')
    p(x + s - 2, dach, 2, ziemia - dach, '#120e2e')
    for (let q = x + 8; q < x + s; q += 8) p(q - 1, dach + 2, 1, ziemia - dach, '#151034')
    for (let y = dach + 9; y < ziemia; y += 7) p(x, y - 1, s, 1, '#151034')
    if (los() < 0.6) {
      // antena
      p(x + 4, dach - 6, 1, 6, '#3a2d6e')
      p(x + 2, dach - 5, 5, 1, '#3a2d6e')
      p(x + 3, dach - 3, 3, 1, '#3a2d6e')
    }
    p(x + s - 10, dach - 3, 6, 3, '#241c50')
    for (let y = dach + 3; y < ziemia - 4; y += 7) {
      for (let q = x + 2; q < x + s - 4; q += 8) {
        const v = los()
        p(q, y, 4, 3, v < 0.3 ? '#ffc76b' : v < 0.36 ? '#ff9ac2' : v < 0.42 ? '#7fe9ff' : v < 0.48 ? '#d98a4a' : '#0f0c28')
        if (v < 0.48) p(q + 2, y, 1, 3, 'rgb(0 0 0 / 0.33)')
      }
    }
    x += s + 3 + Math.floor(los() * 9)
  }
}

/** Zmyślona stacja benzynowa, latarnie i drzewa. */
const pobocze: Warstwa = (ctx, w, _h, ziemia) => {
  const p = pedzel(ctx)
  const los = staleLosowanie(3)
  const sx = Math.floor(w * 0.06) + 6
  p(sx, ziemia - 24, 54, 6, '#e9ecff')
  p(sx, ziemia - 24, 54, 2, '#ff4fa3')
  p(sx, ziemia - 18, 54, 1, '#35e0ff')
  if (SEZON.zaspy) for (let x = 0; x < 54; x += 3) p(sx + x, ziemia - 26 + (x % 2), 3, 2, SNIEG)
  if (SEZON.lampki) for (let x = 1; x < 54; x += 4) p(sx + x, ziemia - 17 + ((x >> 2) % 2), 1, 1, ['#ff4d6d', '#ffd23f', '#4ade80', '#35e0ff'][(x >> 2) % 4])
  p(sx + 2, ziemia - 17, 50, 17, 'rgb(255 243 201 / 0.19)')
  p(sx + 4, ziemia - 17, 3, 17, '#8d8fb8')
  p(sx + 46, ziemia - 17, 3, 17, '#8d8fb8')
  for (const [x, kolor] of [[16, '#ff4fa3'], [30, '#35e0ff']] as const) {
    p(sx + x, ziemia - 9, 6, 9, kolor)
    p(sx + x + 1, ziemia - 8, 4, 3, '#0f0c28')
  }
  // tablica z cenami
  p(sx + 60, ziemia - 30, 13, 30, '#191338')
  p(sx + 61, ziemia - 29, 11, 20, '#0c0a22')
  for (const [y, kolor] of [[27, '#ffb02e'], [21, '#ff4fa3'], [15, '#35e0ff']] as const) {
    p(sx + 63, ziemia - y, 2, 3, kolor)
    p(sx + 66, ziemia - y, 1, 3, kolor)
    p(sx + 68, ziemia - y, 3, 3, kolor)
  }
  for (let x = sx + 88; x < w; x += 46 + Math.floor(los() * 14)) {
    p(x, ziemia - 34, 1, 34, '#4d4682')
    p(x, ziemia - 34, 8, 1, '#4d4682')
    p(x + 6, ziemia - 33, 4, 2, '#fff1b8')
    for (let y = 0; y < 32; y++) p(x + 8 - y * 0.28, ziemia - 31 + y, y * 0.56 + 1, 1, 'rgb(255 233 160 / 0.11)')
    p(x + 23, ziemia - 6, 2, 6, '#241a33')
    p(x + 20, ziemia - 14, 8, 8, '#16243f')
    p(x + 21, ziemia - 17, 6, 4, '#1c3150')
    if (SEZON.zaspy) {
      p(x + 21, ziemia - 18, 6, 2, SNIEG)
      p(x + 20, ziemia - 14, 2, 1, SNIEG)
      p(x + 26, ziemia - 14, 2, 1, SNIEG)
    }
  }
}

const tor: Warstwa = (ctx, w, h, ziemia) => {
  const p = pedzel(ctx)
  const los = staleLosowanie(9)
  const glebokosc = h - ziemia
  p(0, ziemia, w, glebokosc, '#2b2748')
  p(0, ziemia - 3, w, 1, '#8d8fb8')
  for (let x = 0; x < w; x += 8) p(x, ziemia - 3, 1, 3, '#6b6a98')
  p(0, ziemia, w, SEZON.zaspy ? 2 : 1, SEZON.zaspy ? SNIEG : '#8d8fb8')
  if (SEZON.zaspy) for (let x = 0; x < w; x += 3) if (los() < 0.5) p(x, ziemia + 2, 2 + los() * 2, 1, '#c9d6f5')
  for (let i = 0; i < (w * glebokosc) / 30; i++) p(los() * w, ziemia + 3 + los() * glebokosc, 1, 1, los() < 0.5 ? '#353058' : '#231f3d')
  const srodek = ziemia + Math.round(glebokosc * 0.52)
  for (let x = 2; x < w; x += 16) p(x, srodek, 9, Math.max(1, glebokosc * 0.05), '#ffd23f')
  // linia startu w szachownicę
  for (let y = ziemia + 2, i = 0; y < h; y += 3, i++) for (let k = 0; k < 3; k++) p(w / 2 - 5 + k * 3, y, 3, 3, (i + k) % 2 ? '#f4f5ff' : '#0d0b1e')
}

/** Od najdalszej do najbliższej. Im bliżej, tym mocniej rusza się za myszką. */
export const WARSTWY: Warstwa[] = [niebo, dalekieMiasto, bloki, pobocze, tor]
