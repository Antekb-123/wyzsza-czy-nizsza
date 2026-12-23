import { useEffect, useRef } from 'react'
import { malyRuch } from '../efekty/ruch'

const RODZAJE = {
  snieg: { kolory: ['#ffffff', '#c9d6f5', '#93a3d6'], gestosc: 420, predkosc: 7, wiatr: 1.5, szer: 1 },
  liscie: { kolory: ['#e8873a', '#c9502a', '#e6b84a'], gestosc: 1900, predkosc: 6, wiatr: 5, szer: 2 },
}
const CO_ILE = 50 // 20 klatek na sekundę: wystarczy pikselom i oszczędza baterię

/** Śnieg albo liście za kartami. Przy ograniczonym ruchu nic nie pada. */
export function Opady({ rodzaj }: { rodzaj: keyof typeof RODZAJE }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const plotno = ref.current
    const ctx = plotno?.getContext('2d')
    if (!plotno || !ctx || malyRuch()) return
    const { kolory, gestosc, predkosc, wiatr, szer } = RODZAJE[rodzaj]
    let platki: { x: number; y: number; waga: number; kolor: string }[] = []

    const ustaw = () => {
      const skala = plotno.clientWidth >= 700 ? 4 : 3
      plotno.width = Math.ceil(plotno.clientWidth / skala)
      plotno.height = Math.ceil(plotno.clientHeight / skala)
      platki = Array.from({ length: Math.round((plotno.width * plotno.height) / gestosc) }, (_, i) => ({
        x: Math.random() * plotno.width,
        y: Math.random() * plotno.height,
        waga: 0.6 + Math.random(),
        kolor: kolory[i % kolory.length],
      }))
    }
    ustaw()
    const obserwator = new ResizeObserver(ustaw)
    obserwator.observe(plotno)

    let poprzednia = performance.now()
    let klatka = requestAnimationFrame(function rysuj(teraz) {
      klatka = requestAnimationFrame(rysuj)
      if (teraz - poprzednia < CO_ILE) return
      const dt = Math.min((teraz - poprzednia) / 1000, 0.2)
      poprzednia = teraz
      ctx.clearRect(0, 0, plotno.width, plotno.height)
      for (const p of platki) {
        p.y += p.waga * predkosc * dt * 2
        p.x += Math.sin(p.y / 9 + p.waga * 6) * wiatr * dt
        if (p.y > plotno.height) {
          p.y = -2
          p.x = Math.random() * plotno.width
        }
        ctx.fillStyle = p.kolor
        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), szer, 1)
      }
    })
    return () => {
      cancelAnimationFrame(klatka)
      obserwator.disconnect()
    }
  }, [rodzaj])

  return <canvas ref={ref} className="opady" />
}
