import { PACZKI } from '../dane/paczki'
import { czyPaczkaZamknieta } from '../gra/sprzedaz'
import { czytajStatystyki } from '../gra/statystyki'
import type { Paczka } from '../gra/typy'
import { Maskotka } from '../swiat/Maskotka'
import { IkonaPaczki } from './IkonaPaczki'
import { Klodka } from './Klodka'
import { Naglowek } from './Naglowek'
import { T } from '../teksty'

type Props = { naCzas: boolean; onPaczka: (paczka: Paczka) => void; onOferta: () => void; onMenu: () => void }

export function EkranPaczek({ naCzas, onPaczka, onOferta, onMenu }: Props) {
  const widziane = new Set(czytajStatystyki().widziane)
  return (
    <main className="panel relative mx-auto flex max-w-xl flex-col gap-5 p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <Naglowek tytul={naCzas ? T.ekranPaczek.naCzas : T.ekranPaczek.graBezKonca} onPowrot={onMenu}>
        <p className="mt-2 text-xl leading-snug">{T.ekranPaczek.wybierzPaczkeAut}</p>
      </Naglowek>
      <ul className="flex flex-col gap-2.5">
        {PACZKI.map((p) => {
          const zamknieta = czyPaczkaZamknieta(p.id)
          return (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => (zamknieta ? onOferta() : onPaczka(p))}
              className="przycisk przycisk-ciemny min-h-20 w-[calc(100%-6px)] justify-start! gap-4 px-4 py-2 text-left max-[359px]:gap-3 max-[359px]:px-3"
            >
              <IkonaPaczki paczka={p} className="size-10 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block text-[min(1.5rem,5.3vw)] leading-tight tytul">{p.nazwa}</span>
                <span className="block text-lg leading-tight font-semibold text-przygaszony max-[359px]:hidden">{p.opis}</span>
              </span>
              {zamknieta ? (
                <span className="flex shrink-0 flex-col items-center gap-1 text-base leading-tight font-semibold text-akcent">
                  <Klodka className="size-7" />
                  <span className="max-[359px]:sr-only">{T.ekranPaczek.bezLimitu}</span>
                </span>
              ) : (
                <span className="shrink-0 text-right text-base leading-tight font-semibold text-przygaszony">
                  <span className="max-[359px]:sr-only">{T.ekranPaczek.wGarazu}</span>
                  <span className="block text-2xl leading-tight tytul text-tekst">
                    {p.auta.filter((a) => widziane.has(a.id)).length}/{p.auta.length}
                  </span>
                </span>
              )}
            </button>
          </li>
          )
        })}
      </ul>
      <Maskotka mina="czeka" />
    </main>
  )
}
