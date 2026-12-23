import { useEffect, useEffectEvent } from 'react'
import { dzwiek } from '../efekty/dzwiek'
import type { Odznaka } from '../gra/odznaki'
import { T } from '../teksty'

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
    <div className="toast pointer-events-none fixed inset-x-3 bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+var(--reklama,0px))] z-30 mx-auto flex max-w-md items-center gap-4 bg-tekst px-4 py-3 text-tlo shadow-[0_-4px_#ffd23f,0_4px_#c9971a,-4px_0_#ffd23f,4px_0_#c9971a]">
      <span aria-hidden="true" className="text-4xl">
        {odznaka.ikona}
      </span>
      <p className="text-lg leading-tight">
        {T.toast.noweOsiagniecie}
        <strong className="block text-2xl leading-tight tytul">{odznaka.nazwa}</strong>
        {odznaka.opis}
      </p>
    </div>
  )
}
