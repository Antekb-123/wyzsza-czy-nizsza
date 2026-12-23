import type { ReactNode } from 'react'
import { czyDarmowa, GRY_DZIENNIE, ileGier, ileGierZostalo } from '../gra/sprzedaz'
import { Odliczanie } from './Odliczanie'
import { useZegar } from './useZegar'

/** Pokazuje przyciski gry, dopóki są darmowe gry. Potem baner. Po północy przyciski wracają same. */
export function LimitGier({ onOferta, children }: { onOferta: () => void; children: ReactNode }) {
  const chwila = useZegar()
  if (!czyDarmowa()) return children
  const zostalo = ileGierZostalo()
  if (zostalo > 0)
    return (
      <>
        {children}
        <p className="text-center text-lg leading-tight text-przygaszony">
          Darmowe na dziś: {ileGier(zostalo)} z {GRY_DZIENNIE}
        </p>
      </>
    )
  return (
    <section aria-labelledby="baner" className="ramka-led mx-1 px-5 py-4 text-center">
      <h2 id="baner" className="text-4xl leading-none tytul text-akcent">
        Jeszcze jedna runda?
      </h2>
      <p className="mt-2 text-xl leading-snug">
        Darmowe gry na dziś już za Tobą. Nowe będą za{' '}
        <span className="whitespace-nowrap">
          <Odliczanie chwila={chwila} />
        </span>
        .
      </p>
      <button type="button" onClick={onOferta} className="przycisk przycisk-roz mt-4 min-h-14 w-[calc(100%-8px)] px-4 text-2xl tytul">
        Zobacz wersję Bez limitu
      </button>
    </section>
  )
}
