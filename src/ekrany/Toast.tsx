import { useEffect, useEffectEvent } from 'react'
import { dzwiek } from '../efekty/dzwiek'
import type { Odznaka } from '../gra/odznaki'

type Props = { odznaka: Odznaka; onKoniec: () => void }

/** Powiadomienie o nowym osiągnięciu. Przepuszcza kliknięcia, więc nie blokuje przycisków pod spodem. */
export function Toast({ odznaka, onKoniec }: Props) {
  const zamknij = useEffectEvent(onKoniec)
  useEffect(() => {
    dzwiek.odznaka()
    const zegar = setTimeout(() => zamknij(), 3500)
    return () => clearTimeout(zegar)
  }, [])

  return (
    <div className="toast pointer-events-none fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-md items-center gap-4 rounded-2xl bg-tekst px-4 py-3 text-tlo">
      <span aria-hidden="true" className="text-4xl">
        {odznaka.ikona}
      </span>
      <p className="text-lg leading-tight">
        Nowe osiągnięcie
        <strong className="block text-2xl leading-tight font-extrabold">{odznaka.nazwa}</strong>
        {odznaka.opis}
      </p>
    </div>
  )
}
