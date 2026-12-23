import { useLayoutEffect, useRef } from 'react'
import { malyRuch } from '../efekty/ruch'
import { czyNagrywanie } from '../gra/nagrywanie'
import '../efekty/monitor'
import { WARSTWY } from './miasto'
import { Opady } from './Opady'
import { SEZON } from './sezon'

const ZAPAS = 8 // tyle pikseli wystaje z każdej strony, żeby przesuwanie nie odsłoniło brzegu

/** Nocny tor za całą grą. `gra` = w trakcie gry na telefonie tor jest niski, bo miejsce potrzebują auta. */
export function Tlo({ gra }: { gra: boolean }) {
  const ref = useRef<HTMLDivElement>(null)

  // Przed pokazaniem strony, inaczej tło skakałoby przy wczytywaniu.
  useLayoutEffect(() => {
    const tlo = ref.current
    if (!tlo) return
    const plotna = [...tlo.querySelectorAll<HTMLCanvasElement>('.warstwa')]
    let skala = 4 // ile prawdziwych pikseli ma jeden piksel rysunku

    const rysuj = () => {
      const { clientWidth: w, clientHeight: h } = tlo
      if (!w || !h) return
      skala = Math.min(Math.max(Math.round(Math.min(w / 130, h / 180)), 2), 8)
      const szer = Math.ceil(w / skala) + 2 * ZAPAS
      const wys = Math.ceil(h / skala)
      // Te same wysokości co --tor w gra.css
      const tor = !gra ? h * 0.17 : w > h ? h * 0.2 : czyNagrywanie ? h * 0.09 : 58 * Math.min(w / 390, h / 780, 2.2)
      const ziemia = wys - Math.round(tor / skala)
      plotna.forEach((plotno, i) => {
        plotno.width = szer
        plotno.height = wys
        plotno.style.width = `${szer * skala}px`
        plotno.style.height = `${wys * skala}px`
        plotno.style.left = `${-ZAPAS * skala}px`
        const ctx = plotno.getContext('2d')
        if (ctx) WARSTWY[i](ctx, szer, wys, ziemia)
      })
    }
    rysuj()
    let zegar = 0
    const obserwator = new ResizeObserver(() => {
      clearTimeout(zegar)
      zegar = window.setTimeout(rysuj, 80)
    })
    obserwator.observe(tlo)

    // Paralaksa: mysz przesuwa warstwy na boki, a przewijanie chowa dalekie miasto za torem.
    let mysz = 0
    let klatka = 0
    const przesun = () => {
      klatka = 0
      const przewiniete = Math.min(window.scrollY / 600, 1)
      plotna.forEach((plotno, i) => {
        const y = i === 0 ? 0 : (plotna.length - 1 - i) * przewiniete * 2 * skala
        plotno.style.transform = `translate(${-mysz * i * skala * 0.9}px, ${y}px)`
      })
    }
    const zaplanuj = () => {
      klatka ||= requestAnimationFrame(przesun)
    }
    const ruch = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      mysz = (e.clientX / window.innerWidth - 0.5) * 2
      zaplanuj()
    }
    if (!malyRuch()) {
      window.addEventListener('pointermove', ruch, { passive: true })
      window.addEventListener('scroll', zaplanuj, { passive: true })
    }
    return () => {
      obserwator.disconnect()
      clearTimeout(zegar)
      cancelAnimationFrame(klatka)
      window.removeEventListener('pointermove', ruch)
      window.removeEventListener('scroll', zaplanuj)
    }
  }, [gra])

  return (
    <div ref={ref} aria-hidden="true" className="tlo">
      {WARSTWY.map((_, i) => (
        <canvas key={i} className="warstwa" />
      ))}
      {SEZON.opady && <Opady rodzaj={SEZON.opady} />}
      <div className="monitor" />
    </div>
  )
}
