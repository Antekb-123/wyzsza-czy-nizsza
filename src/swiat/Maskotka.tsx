import { useEffect, useRef } from 'react'
import { malyRuch } from '../efekty/ruch'
import { narysujMalucha, SZER, WYS, type Mina } from './maluch'

type Props = { mina: Exclude<Mina, 'mruga'>; className?: string }

/** Maluch, który przeżywa grę razem z graczem. Czekając, co jakiś czas mruga. */
export function Maskotka({ mina, className = '' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const ctx = ref.current?.getContext('2d')
    if (!ctx) return
    narysujMalucha(ctx, mina)
    if (mina !== 'czeka' || malyRuch()) return
    let otworz = 0
    const mruganie = setInterval(() => {
      narysujMalucha(ctx, 'mruga')
      otworz = window.setTimeout(() => narysujMalucha(ctx, 'czeka'), 140)
    }, 3600)
    return () => {
      clearInterval(mruganie)
      clearTimeout(otworz)
    }
  }, [mina])

  return <canvas ref={ref} width={SZER} height={WYS} aria-hidden="true" className={`maskotka maskotka-${mina} ${className}`} />
}
