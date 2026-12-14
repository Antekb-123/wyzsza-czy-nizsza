import { useEffect, useRef } from 'react'
import { malyRuch } from './ruch'

const KOLORY = ['#ffd23f', '#4ade80', '#f4f5f7', '#ff6b6b', '#5aa9ff']
const CZAS = 3000

/** Jeden wystrzał konfetti na cały ekran. Nie blokuje klikania. */
export function Konfetti() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const plotno = ref.current
    const ctx = plotno?.getContext('2d')
    if (!plotno || !ctx || malyRuch()) return

    const { innerWidth: szer, innerHeight: wys } = window
    const skala = Math.min(window.devicePixelRatio, 2) // ostre, ale bez zarzynania telefonu
    plotno.width = szer * skala
    plotno.height = wys * skala
    ctx.scale(skala, skala)

    // Połowa papierków leci z lewego dolnego rogu, połowa z prawego.
    const papierki = Array.from({ length: 110 }, (_, i) => {
      const zLewej = i % 2 === 0
      return {
        x: zLewej ? 0 : szer,
        y: wys * 0.75,
        vx: (zLewej ? 1 : -1) * (0.15 + Math.random() * 0.85) * Math.max(szer, 420) * 0.9,
        vy: -(0.7 + Math.random() * 0.7) * wys,
        obrot: Math.random() * 6,
        predkoscObrotu: (Math.random() - 0.5) * 14,
        rozmiar: 6 + Math.random() * 7,
        kolor: KOLORY[i % KOLORY.length],
      }
    })

    const poczatek = performance.now()
    let poprzednia = poczatek
    let klatka = requestAnimationFrame(function rysuj(teraz) {
      const dt = Math.min(Math.max(teraz - poprzednia, 0) / 1000, 0.05)
      const wiek = teraz - poczatek
      poprzednia = teraz
      ctx.clearRect(0, 0, szer, wys)
      if (wiek > CZAS) return
      ctx.globalAlpha = Math.min(1, (CZAS - wiek) / 600)
      for (const p of papierki) {
        p.vy += wys * 1.3 * dt
        p.vx *= 1 - 0.9 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.obrot += p.predkoscObrotu * dt
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.obrot)
        ctx.fillStyle = p.kolor
        ctx.fillRect(-p.rozmiar / 2, -p.rozmiar / 4, p.rozmiar, p.rozmiar / 2)
        ctx.restore()
      }
      klatka = requestAnimationFrame(rysuj)
    })
    return () => cancelAnimationFrame(klatka)
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 size-full" />
}
