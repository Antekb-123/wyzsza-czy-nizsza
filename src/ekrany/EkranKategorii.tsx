import type { Tryb } from '../gra/kategorie'
import { czytajRekord } from '../gra/rekord'
import { dostepneTryby, naCzas as wersjaNaCzas } from '../gra/tryby'
import type { Paczka } from '../gra/typy'
import { Maskotka } from '../swiat/Maskotka'
import { IkonaPaczki } from './IkonaPaczki'
import { LimitGier } from './LimitGier'
import { Naglowek } from './Naglowek'

type Props = { naCzas: boolean; paczka: Paczka; onWybor: (tryb: Tryb) => void; onPaczki: () => void; onOferta: () => void }

export function EkranKategorii({ naCzas, paczka, onWybor, onPaczki, onOferta }: Props) {
  const tryby = dostepneTryby(paczka)
  return (
    <main className="panel relative mx-auto flex max-w-md flex-col gap-5 p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <Naglowek
        tytul={
          <span className="flex items-center gap-3">
            <IkonaPaczki paczka={paczka} className="size-10 shrink-0" />
            {paczka.nazwa}
          </span>
        }
        powrot="Paczki"
        onPowrot={onPaczki}
      >
        <p className="mt-2 text-xl leading-snug">
          {naCzas ? 'Masz 60 sekund. Każda pomyłka zabiera 5.' : 'Im dalej, tym trudniej. Na całą grę masz trzy jokery.'}
        </p>
      </Naglowek>
      <LimitGier onOferta={onOferta}>
        <div className="flex flex-col gap-2.5">
          {(naCzas ? tryby.map(wersjaNaCzas) : tryby).map((tryb, i) => (
            <button
              key={tryb.id}
              type="button"
              onClick={() => onWybor(tryb)}
              className={`przycisk min-h-16 justify-between! gap-4 px-5 text-left ${i === 0 ? '' : 'przycisk-ciemny'}`}
            >
              <span>
                <span className="block text-2xl leading-tight tytul">{tryby[i].nazwa}</span>
                <span className="block text-lg leading-tight font-semibold">{tryb.opis}</span>
              </span>
              <span className="shrink-0 text-right text-lg leading-tight font-semibold">
                rekord <span className="block text-2xl tytul tabular-nums">{czytajRekord(tryb.id)}</span>
              </span>
            </button>
          ))}
        </div>
      </LimitGier>
      <Maskotka mina="czeka" />
    </main>
  )
}
