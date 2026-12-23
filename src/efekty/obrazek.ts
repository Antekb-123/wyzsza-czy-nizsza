// Obrazek z wynikiem wyścigu dnia, w tym samym świecie co gra.
import { dobreZ, ILE_PAR, premieZ } from '../gra/dzien'
import { dlugaData, krotkaData, nazwaDnia, numerWyscigu } from '../gra/kalendarz'
import { ileDni, link } from '../gra/udostepnij'
import type { Przejazd } from '../gra/zasady'
import { narysujMalucha, SZER, WYS } from '../swiat/maluch'
import { WARSTWY } from '../swiat/miasto'
import { T } from '../teksty'

// 9:16 ma puste brzegi u góry i na dole, bo zasłaniają je przyciski Instagrama i TikToka.
export const FORMATY = {
  '9:16': { opis: T.obrazek.relacja, wys: 1920, ziemia: 0.8, tytul: 330, wyscig: 660, tablica: 830, siatka: 1190, adres: 1480, maluch: 1500, skala: 9 },
  '1:1': { opis: T.obrazek.post, wys: 1080, ziemia: 0.86, tytul: 100, wyscig: 345, tablica: 455, siatka: 700, adres: 1000, maluch: 920, skala: 5 },
} as const
export type Format = keyof typeof FORMATY

const SZEROKOSC = 1080
const PIKSEL = 6 // tyle prawdziwych pikseli ma jeden piksel rysunku

const plotno = (szer: number, wys: number) => {
  const p = document.createElement('canvas')
  p.width = szer
  p.height = wys
  const ctx = p.getContext('2d')
  if (!ctx) throw new Error('Brak płótna')
  return { p, ctx }
}

type Wynik = { data: string; przebieg: Przejazd[]; seria: number }

export async function narysujWynik(format: Format, { data, przebieg, seria }: Wynik): Promise<Blob> {
  const f = FORMATY[format]
  const { p, ctx } = plotno(SZEROKOSC, f.wys)
  await document.fonts.load('100px "Jersey 25"', 'WyścigŻółćąęńśź#0123456789·')
  ctx.imageSmoothingEnabled = false

  // miasto i tor
  const [w, h] = [SZEROKOSC / PIKSEL, f.wys / PIKSEL]
  for (const warstwa of WARSTWY) {
    const mala = plotno(w, h)
    warstwa(mala.ctx, w, h, Math.round(h * f.ziemia))
    ctx.drawImage(mala.p, 0, 0, SZEROKOSC, f.wys)
  }

  const napis = (tekst: string, rozmiar: number, x: number, y: number, kolor: string, neon?: string) => {
    ctx.font = `${rozmiar}px "Jersey 25"`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    if (neon) {
      ctx.strokeStyle = neon
      ctx.lineWidth = 10
      ctx.lineJoin = 'round'
      ctx.shadowColor = neon
      ctx.shadowBlur = 40
      ctx.strokeText(tekst, x, y)
      ctx.shadowBlur = 0
    }
    ctx.fillStyle = kolor
    ctx.fillText(tekst, x, y, SZEROKOSC - 120)
  }
  const ramka = (x: number, y: number, szer: number, wys: number) => {
    ctx.fillStyle = '#6b5bb8'
    ctx.fillRect(x - PIKSEL, y, szer + 2 * PIKSEL, wys)
    ctx.fillRect(x, y - PIKSEL, szer, wys + 2 * PIKSEL)
    ctx.fillStyle = '#0f0b26'
    ctx.fillRect(x, y, szer, wys)
  }
  const srodek = SZEROKOSC / 2

  // jedna tablica z całym wynikiem
  const gora = f.tytul - (format === '9:16' ? 70 : 60)
  ramka(90, gora, 900, f.siatka + 230 - gora)

  // szyld
  if (format === '9:16') {
    napis(T.obrazek.wyzsza, 170, srodek, f.tytul + 40, '#ffe3f1', '#ff2f92')
    napis(T.obrazek.czyNizsza, 170, srodek, f.tytul + 185, '#e2fbff', '#0a9fd0')
  } else {
    napis(T.obrazek.wyzsza, 112, srodek, f.tytul + 25, '#ffe3f1', '#ff2f92')
    napis(T.obrazek.czyNizsza, 112, srodek, f.tytul + 125, '#e2fbff', '#0a9fd0')
  }

  napis(T.obrazek.wyscig(numerWyscigu(data), krotkaData(data)), 84, srodek, f.wyscig, '#ffd23f')
  napis(`${nazwaDnia(data)} · ${dlugaData(data)}`, 46, srodek, f.wyscig + (format === '9:16' ? 80 : 62), '#c3bbea')
  const komplet = dobreZ(przebieg) === ILE_PAR
  const premie = premieZ(przebieg)
  const zPremia = premie ? ` · ${T.limit.premiaRazem(premie)}` : ''
  const zSeria = seria > 1 ? ` · seria ${ileDni(seria)}` : ''
  napis(`${dobreZ(przebieg)}/${ILE_PAR}`, format === '9:16' ? 280 : 200, srodek, f.tablica + (format === '9:16' ? 150 : 95), '#ff9d2e')
  const podpis = `${komplet ? ' · Komplet!' : ''}${zPremia}${zSeria}`.slice(3)
  if (podpis) napis(podpis, 50, srodek, f.siatka - 45, '#4ade80')

  // siatka odpowiedzi: ptaszek i krzyżyk, żeby nie polegać na samym kolorze
  const [bok, odstep] = [56, 14]
  const x0 = srodek - (5 * bok + 4 * odstep) / 2
  przebieg.forEach(({ dobrze }, i) => {
    const x = x0 + (i % 5) * (bok + odstep)
    const y = f.siatka + Math.floor(i / 5) * (bok + odstep)
    ctx.fillStyle = dobrze ? '#22a55b' : '#c42a48'
    ctx.fillRect(x, y, bok, bok)
    ctx.fillStyle = '#ffffff'
    const wzor = dobrze ? ['......', '.....#', '....##', '#..##.', '####..', '.##...'] : ['##..##', '.####.', '..##..', '..##..', '.####.', '##..##']
    wzor.forEach((rzad, r) => [...rzad].forEach((znak, k) => znak === '#' && ctx.fillRect(x + 10 + k * 6, y + 10 + r * 6, 6, 6)))
  })

  const maly = plotno(SZER, WYS)
  narysujMalucha(maly.ctx, komplet ? 'szaleje' : dobreZ(przebieg) >= ILE_PAR / 2 ? 'cieszy' : 'smuci')
  ctx.drawImage(maly.p, format === '9:16' ? srodek - (SZER * f.skala) / 2 : 60, f.maluch, SZER * f.skala, WYS * f.skala)

  const adres = link().replace(/^https?:\/\/|\/$/g, '')
  const yAdresu = format === '9:16' ? f.siatka + 262 : f.adres
  ctx.font = '40px "Jersey 25"'
  const szerAdresu = Math.min(ctx.measureText(adres).width + 50, 960)
  const xAdresu = format === '9:16' ? srodek : 620
  ramka(xAdresu - szerAdresu / 2, yAdresu - 30, szerAdresu, 60)
  napis(adres, 40, xAdresu, yAdresu, '#ffffff')

  return new Promise((ok, zle) => p.toBlob((b) => (b ? ok(b) : zle(new Error('Brak pliku'))), 'image/png'))
}
