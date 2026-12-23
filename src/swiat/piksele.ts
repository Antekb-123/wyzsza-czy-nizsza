export type Rysuj = (x: number, y: number, szer: number, wys: number, kolor: string) => void

/** Maluje prostokąty równo do pikseli płótna. Z nich składa się cały świat gry. */
export function pedzel(ctx: CanvasRenderingContext2D): Rysuj {
  return (x, y, szer, wys, kolor) => {
    ctx.fillStyle = kolor
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(szer), Math.round(wys))
  }
}

/** Losowanie ze stałym początkiem, żeby miasto zawsze wyglądało tak samo. */
export function staleLosowanie(ziarno: number) {
  let stan = ziarno
  return () => {
    stan = (stan + 0x6d2b79f5) | 0
    let t = Math.imul(stan ^ (stan >>> 15), stan | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
