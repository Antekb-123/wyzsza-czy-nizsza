import { Konfetti } from '../efekty/Konfetti'
import { PrzyciskDzwieku } from '../efekty/PrzyciskDzwieku'
import { Maskotka } from '../swiat/Maskotka'
import type { Fakt } from '../gra/ciekawostki'
import { dzienPolski } from '../gra/czas'
import { czytajSerie, ILE_PAR } from '../gra/dzien'
import { ileDni, krotkaData, siatka, tekstDnia } from '../gra/udostepnij'
import type { Runda } from '../gra/zasady'
import { Ciekawostka } from './Ciekawostka'
import { Odliczanie } from './Odliczanie'
import { OstatniaPara } from './OstatniaPara'
import { Wyswietlacz } from './Wyswietlacz'
import { PrzyciskUdostepniania } from './PrzyciskUdostepniania'
import { useZegar } from './useZegar'

type Props = {
  data: string
  punkty: number
  pary: Runda[]
  fakt: Fakt | null
  swiezo: boolean // prosto po grze, a nie przy ponownym zajrzeniu
  onNowe: () => void
  onMenu: () => void
}

export function EkranDnia({ data, punkty, pary, fakt, swiezo, onNowe, onMenu }: Props) {
  const chwila = useZegar()
  const seria = czytajSerie(data)
  const nowyDzien = dzienPolski(chwila) !== data
  const komplet = punkty === ILE_PAR

  return (
    <main className="panel relative mx-auto flex max-w-md flex-col justify-between gap-5 p-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:justify-center">
      {swiezo && komplet && <Konfetti />}
      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3">
        <PrzyciskDzwieku />
      </div>
      <div>
        <h1 className="text-4xl tytul">{komplet ? 'Komplet!' : 'Wyzwanie dnia'}</h1>
        <p className="text-2xl text-przygaszony">{krotkaData(data)}</p>
        <p className={`${swiezo ? 'wyskok' : ''} ramka-led mx-1 mt-5 flex w-fit origin-left items-end gap-3 px-4 py-3 text-8xl leading-none niski:text-7xl`}>
          <Wyswietlacz liczba={punkty} miejsca={2} />
          <span className="text-4xl text-[#ffc58a] tytul">z {ILE_PAR}</span>
        </p>
        <p aria-hidden="true" className="mt-2 text-xl leading-tight break-all">
          {siatka(punkty)}
        </p>
        {seria > 0 && <p className="mt-2 text-2xl tytul text-akcent">🔥 Seria: {ileDni(seria)}</p>}
        {!komplet && pary[punkty] && <OstatniaPara {...pary[punkty]} />}
        {fakt && <Ciekawostka {...fakt} />}
      </div>

      <div className="flex flex-col gap-3">
        {nowyDzien ? (
          <button type="button" onClick={onNowe} className="przycisk min-h-20 text-3xl tytul">
            Zagraj nowe wyzwanie
          </button>
        ) : (
          <p className="text-center text-xl">
            Następne wyzwanie za{' '}
            <strong className="text-3xl tytul">
              <Odliczanie chwila={chwila} />
            </strong>
          </p>
        )}
        <PrzyciskUdostepniania tekst={tekstDnia(data, punkty, seria)} className={nowyDzien ? 'przycisk-ciemny' : ''} />
        <button type="button" onClick={onMenu} className="min-h-12 cursor-pointer text-xl font-semibold text-przygaszony hover:text-tekst">
          Menu
        </button>
      </div>
      <Maskotka mina={komplet ? 'szaleje' : punkty > 0 ? 'cieszy' : 'smuci'} />
    </main>
  )
}
