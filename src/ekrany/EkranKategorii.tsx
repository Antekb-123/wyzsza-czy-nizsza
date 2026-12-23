import { PrzyciskDzwieku } from '../efekty/PrzyciskDzwieku'
import { Maskotka } from '../swiat/Maskotka'
import type { Tryb } from '../gra/kategorie'
import type { Paczka } from '../gra/typy'
import { czytajRekord } from '../gra/rekord'
import { dostepneTryby, naCzas as wersjaNaCzas } from '../gra/tryby'
import { WyborPaczki } from './WyborPaczki'

type Props = { naCzas: boolean; paczka: Paczka; onPaczka: (paczka: Paczka) => void; onWybor: (tryb: Tryb) => void; onMenu: () => void }

export function EkranKategorii({ naCzas, paczka, onPaczka, onWybor, onMenu }: Props) {
  const tryby = dostepneTryby(paczka)
  return (
    <main className="panel relative mx-auto flex max-w-md flex-col justify-between gap-6 p-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:justify-center">
      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3">
        <PrzyciskDzwieku />
      </div>
      <div>
        <button type="button" onClick={onMenu} className="-ml-3 min-h-11 cursor-pointer px-3 text-xl font-semibold text-przygaszony hover:text-tekst">
          ‹ Menu
        </button>
        <h1 className="mt-2 text-5xl leading-none sm:text-6xl tytul">{naCzas ? 'Na czas' : 'Gra bez końca'}</h1>
        <p className="mt-3 text-2xl leading-snug">
          {naCzas
            ? 'Masz 60 sekund. Każda pomyłka zabiera 5.'
            : 'Im dalej, tym trudniej. Na całą grę masz trzy jokery.'}
        </p>
        <div className="mt-5">
          <WyborPaczki wybrana={paczka} onWybor={onPaczka} />
        </div>
      </div>
      <div className="flex flex-col gap-2.5">
        {(naCzas ? tryby.map(wersjaNaCzas) : tryby).map((tryb, i) => (
          <button
            key={tryb.id}
            type="button"
            onClick={() => onWybor(tryb)}
            className={`przycisk min-h-16 justify-between gap-4 px-5 text-left ${i === 0 ? '' : 'przycisk-ciemny'}`}
          >
            <span>
              <span className="block text-2xl leading-tight tytul">{tryby[i].nazwa}</span>
              <span className="block text-lg leading-tight font-semibold opacity-80">{tryb.opis}</span>
            </span>
            <span className="shrink-0 text-right text-lg leading-tight font-semibold">
              rekord <span className="block text-2xl tytul tabular-nums">{czytajRekord(tryb.id)}</span>
            </span>
          </button>
        ))}
      </div>
      <Maskotka mina="czeka" />
    </main>
  )
}
