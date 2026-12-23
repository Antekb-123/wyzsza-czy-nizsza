import type { ReactNode } from 'react'
import { czyDarmowa, GRY_DZIENNIE, ileGier, ileGierZostalo } from '../gra/sprzedaz'
import { Odliczanie } from './Odliczanie'
import { useZegar } from './useZegar'
import { T } from '../teksty'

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
          {T.limitGier.darmoweNaDzis} {ileGier(zostalo)} {T.limitGier.z} {GRY_DZIENNIE}
        </p>
      </>
    )
  return (
    <section aria-labelledby="baner" className="ramka-led mx-1 px-5 py-4 text-center">
      <h2 id="baner" className="text-4xl leading-none tytul text-akcent">
        {T.limitGier.jeszczeJednaRunda}
      </h2>
      <p className="mt-2 text-xl leading-snug">
        {T.limitGier.darmoweGryNaDzis}{' '}
        <span className="whitespace-nowrap">
          <Odliczanie chwila={chwila} />
        </span>
        .
      </p>
      <button type="button" onClick={onOferta} className="przycisk przycisk-roz mt-4 min-h-14 w-[calc(100%-8px)] px-4 text-2xl tytul">
        {T.limitGier.zobaczWersjeBezLimitu}
      </button>
    </section>
  )
}
