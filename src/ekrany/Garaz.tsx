import { useState } from 'react'
import { AUTA, PACZKI } from '../dane/paczki'
import { czytajStatystyki } from '../gra/statystyki'
import type { Auto } from '../gra/typy'
import { Maskotka } from '../swiat/Maskotka'
import { Kadr } from './Kadr'
import { Naglowek } from './Naglowek'
import { Sylwetka } from './Sylwetka'
import { SzczegolyAut } from './SzczegolyAut'
import { WyborPaczki } from './WyborPaczki'
import { T } from '../teksty'

const NUMERY = new Map(AUTA.map((a, i) => [a.id, String(i + 1).padStart(3, '0')]))

/** Album z autami, które gracz już spotkał. Reszta czeka jako zakryte sylwetki. */
export function Garaz({ onMenu }: { onMenu: () => void }) {
  const [paczka, setPaczka] = useState(PACZKI[0])
  const [widziane] = useState(() => new Set(czytajStatystyki().widziane))
  const [otwarte, setOtwarte] = useState<Auto | null>(null)
  const zebrane = paczka.auta.filter((a) => widziane.has(a.id)).length

  return (
    <main className="panel relative mx-auto flex max-w-4xl flex-col gap-5 p-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-5">
      <Naglowek tytul={T.garaz.mojGaraz} onPowrot={onMenu}>
        <p className="mt-2 text-xl leading-snug">{T.garaz.autoTrafiaTuGdy}</p>
      </Naglowek>
      <WyborPaczki wybrana={paczka} onWybor={setPaczka} />
      <div>
        <p aria-live="polite" className="text-xl">
          <strong className="text-5xl leading-none tytul text-akcent">
            {zebrane}/{paczka.auta.length}
          </strong>{' '}
          {zebrane === paczka.auta.length ? 'Komplet!' : T.garaz.zebranychAut}
        </p>
        <div aria-hidden="true" className="ramka-led relative mx-1 mt-3 h-4">
          <div className="h-full bg-akcent" style={{ width: `${(100 * zebrane) / paczka.auta.length}%` }} />
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {paczka.auta.map((a) => {
          const numer = <span className="absolute top-0 left-0 z-1 bg-[#0f0b26] px-1.5 pb-0.5 text-lg leading-tight tytul text-akcent">{NUMERY.get(a.id)}</span>
          return (
            <li key={a.id} className="naklejka">
              {widziane.has(a.id) ? (
                <button type="button" onClick={() => setOtwarte(a)} className="naklejka-auto">
                  {numer}
                  <span className="relative block aspect-video w-full overflow-hidden bg-powierzchnia">{a.zdjecie && <Kadr zdjecie={a.zdjecie} kadr={a.kadr} miniatura />}</span>
                  <span className="block px-2 pt-1.5 text-sm leading-tight text-przygaszony">{a.marka}</span>
                  <span className="block px-2 pb-2 text-xl leading-none wrap-anywhere tytul">{a.model}</span>
                </button>
              ) : (
                <div className="naklejka-pusta">
                  {numer}
                  <span className="grid aspect-video w-full place-items-center">
                    <Sylwetka rodzaj={a.segment} className="w-3/4 text-[#3b3078]" />
                  </span>
                  <span className="block px-2 pt-1.5 pb-2 text-xl leading-tight tytul text-przygaszony">
                    ???<span className="sr-only"> {T.garaz.jeszczeNiespotkane}</span>
                  </span>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {otwarte && <SzczegolyAut auta={[otwarte]} onZamknij={() => setOtwarte(null)} />}
      <Maskotka mina={zebrane === paczka.auta.length ? 'szaleje' : 'czeka'} />
    </main>
  )
}
