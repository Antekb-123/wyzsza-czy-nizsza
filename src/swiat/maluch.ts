// Maskotka gry: Maluch, któremu reflektory służą za oczy. Własny rysunek, 30×32 piksele.
import { pedzel } from './piksele'
import { SEZON } from './sezon'

export type Mina = 'czeka' | 'mruga' | 'cieszy' | 'smuci' | 'szaleje' | 'zaspal'

export const SZER = 30
export const WYS = 32

const LAKIER = '#ffb52e'
const CIEN = '#d9791c'
const BLASK = '#ffd977'
const KRESKA = '#5b3a12'
const ZRENICA = '#1a1430'

export function narysujMalucha(ctx: CanvasRenderingContext2D, mina: Mina) {
  const p = pedzel(ctx)
  const y = 10 // nad dachem jest miejsce na czapkę
  ctx.clearRect(0, 0, SZER, WYS)

  // dach, szyba i słupki
  p(7, y, 16, 1, BLASK)
  p(6, y + 1, 18, 2, LAKIER)
  p(5, y + 3, 20, 5, LAKIER)
  p(7, y + 3, 16, 5, '#2b2a5e')
  p(8, y + 3, 4, 3, '#7fd4ff')
  p(12, y + 3, 2, 4, '#4f8fd0')
  p(5, y + 3, 1, 5, CIEN)
  p(24, y + 3, 1, 5, CIEN)
  // lusterka i maska
  p(2, y + 6, 3, 2, CIEN)
  p(25, y + 6, 3, 2, CIEN)
  p(2, y + 8, 26, 8, LAKIER)
  p(3, y + 8, 24, 1, BLASK)
  p(2, y + 14, 26, 2, CIEN)

  // reflektory, czyli oczy
  for (const x of [4, 18]) {
    p(x, y + 8, 8, 6, KRESKA)
    p(x + 1, y + 8, 6, 6, '#ffffff')
    if (mina === 'czeka') {
      p(x + 3, y + 10, 3, 4, ZRENICA)
      p(x + 3, y + 10, 1, 1, '#ffffff')
    } else if (mina === 'smuci') {
      p(x + 3, y + 11, 3, 3, ZRENICA)
      p(x + 1, y + 8, 6, 2, CIEN) // opadnięta powieka
    } else if (mina === 'zaspal') {
      p(x + 1, y + 8, 6, 5, CIEN) // oczy zamknięte do połowy
      p(x + 1, y + 12, 6, 1, ZRENICA)
    } else if (mina === 'szaleje') {
      p(x + 3, y + 8, 2, 6, '#ff2f92') // gwiazdy w oczach
      p(x + 1, y + 10, 6, 2, '#ff2f92')
      p(x + 2, y + 9, 4, 4, '#ff2f92')
    } else {
      p(x + 1, y + 8, 6, 6, LAKIER)
      if (mina === 'mruga') p(x + 1, y + 11, 6, 1, ZRENICA)
      else {
        // przymrużone z radości: ^ ^
        p(x + 1, y + 11, 1, 2, ZRENICA)
        p(x + 2, y + 10, 1, 1, ZRENICA)
        p(x + 3, y + 9, 2, 1, ZRENICA)
        p(x + 5, y + 10, 1, 1, ZRENICA)
        p(x + 6, y + 11, 1, 2, ZRENICA)
      }
    }
  }
  if (mina === 'smuci') p(5, y + 15, 2, 3, '#7fd4ff') // łza

  if (mina === 'zaspal') {
    // „Z” nad dachem i otwarta z chrapania buzia
    for (const [x, g] of [[1, 5], [0, 0]]) {
      p(x, g, 4, 1, '#7fe9ff')
      p(x + 2, g + 1, 1, 1, '#7fe9ff')
      p(x + 1, g + 2, 1, 1, '#7fe9ff')
      p(x, g + 3, 4, 1, '#7fe9ff')
    }
  }

  // usta
  if (mina === 'zaspal') p(14, y + 11, 3, 3, KRESKA)
  else if (mina === 'smuci') {
    p(13, y + 11, 4, 1, KRESKA)
    p(12, y + 12, 1, 1, KRESKA)
    p(17, y + 12, 1, 1, KRESKA)
  } else {
    p(12, y + 11, 1, 1, KRESKA)
    p(17, y + 11, 1, 1, KRESKA)
    const smiech = mina === 'cieszy' || mina === 'szaleje'
    p(13, y + 12, 4, smiech ? 2 : 1, KRESKA)
    if (smiech) p(14, y + 13, 2, 1, '#ff6a7c')
  }

  // zderzak, tablica i koła
  p(1, y + 16, 28, 2, '#cfd6ee')
  p(1, y + 18, 28, 1, '#7e84a8')
  p(11, y + 15, 8, 3, '#ffffff')
  p(12, y + 16, 2, 1, '#333333')
  p(15, y + 16, 3, 1, '#333333')
  p(3, y + 19, 6, 3, '#15122a')
  p(21, y + 19, 6, 3, '#15122a')

  if (SEZON.czapka === 'mikolaj') {
    p(8, y - 1, 14, 2, '#ffffff')
    p(9, y - 3, 12, 2, '#e8243c')
    p(11, y - 5, 9, 2, '#e8243c')
    p(14, y - 7, 6, 2, '#e8243c')
    p(17, y - 8, 5, 2, '#c4162f')
    p(21, y - 7, 3, 3, '#ffffff')
    p(9, y - 3, 3, 1, '#ff6a7c')
  }
}
