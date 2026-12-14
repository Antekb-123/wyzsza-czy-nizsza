import { doPolnocy } from '../gra/czas'

const dwie = (n: number) => String(n).padStart(2, '0')

export function Odliczanie({ chwila }: { chwila: number }) {
  const s = Math.max(0, Math.ceil(doPolnocy(chwila) / 1000))
  return (
    <span className="tabular-nums">
      {dwie(Math.floor(s / 3600))}:{dwie(Math.floor(s / 60) % 60)}:{dwie(s % 60)}
    </span>
  )
}
