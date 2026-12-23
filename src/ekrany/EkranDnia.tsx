import { Konfetti } from '../efekty/Konfetti'
import { PrzyciskDzwieku } from '../efekty/PrzyciskDzwieku'
import type { Fakt } from '../gra/ciekawostki'
import { dzienPolski } from '../gra/czas'
import { czyKoniec, czytajSerie, czytajWyscig, dobreZ, ILE_PAR, premieZ, punktyZ, sredniCzas } from '../gra/dzien'
import { dlugaData, nazwaDnia, numerWyscigu } from '../gra/kalendarz'
import type { Przejazd, Runda } from '../gra/zasady'
import { Maskotka } from '../swiat/Maskotka'
import { Ciekawostka } from './Ciekawostka'
import { Dziennik } from './Dziennik'
import { czyZgloszenia } from '../gra/zgloszenia'
import { naSekundy } from '../gra/sekundy'
import { ListaPar } from './ListaPar'
import { Odliczanie } from './Odliczanie'
import { UdostepnijWyscig } from './UdostepnijWyscig'
import { useZegar } from './useZegar'
import { Wyswietlacz } from './Wyswietlacz'
import { T } from '../teksty'

type Props = {
  data: string
  pary: (Runda | null)[]
  przebieg: Przejazd[]
  fakt: Fakt | null
  archiwum: boolean // odrobiony po czasie
  swiezo: boolean // prosto po grze, a nie przy ponownym zajrzeniu
  onNowe: () => void
  onArchiwum: () => void
  onMenu: () => void
}

/** Podsumowanie wyścigu dnia. */
export function EkranDnia({ data, pary, przebieg, fakt, archiwum, swiezo, onNowe, onArchiwum, onMenu }: Props) {
  const chwila = useZegar()
  const dzis = dzienPolski(chwila)
  const punkty = punktyZ(przebieg)
  const dzisiejszy = czytajWyscig(dzis)
  const dobre = dobreZ(przebieg)
  const premie = premieZ(przebieg)
  const czas = sredniCzas(przebieg)
  const komplet = dobre === ILE_PAR

  return (
    <main className="panel relative mx-auto flex max-w-xl flex-col gap-6 p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      {swiezo && komplet && <Konfetti />}
      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3">
        <PrzyciskDzwieku />
      </div>
      <section>
        <h1 className="pr-10 text-5xl leading-none tytul text-akcent">{T.ekranDnia.wyscig}{numerWyscigu(data)}</h1>
        <p className="mt-1 text-lg leading-tight">
          {nazwaDnia(data)} <span className="text-przygaszony">· {dlugaData(data)}</span>
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4">
          <p className={`${swiezo ? 'wyskok' : ''} ramka-led mx-1 flex w-fit origin-left items-end gap-3 px-4 py-3 text-7xl leading-none`}>
            <Wyswietlacz liczba={punkty} miejsca={2} />
            <span className="text-3xl text-[#ffc58a] tytul">{T.wspolne.pkt}</span>
          </p>
          <div>
            {komplet && <p className="mb-1 text-2xl leading-none tytul text-dobrze">{T.ekranDnia.komplet}</p>}
            <div aria-hidden="true" className="grid w-fit grid-cols-5 gap-1">
              {przebieg.map((p, i) => (
                <span key={i} className={`grid size-6 place-items-center text-sm leading-none font-bold text-tlo ${p.dobrze ? 'bg-dobrze' : 'bg-zle'}`}>
                  {p.dobrze ? '✓' : '✕'}
                </span>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-4 text-xl leading-snug">
          {T.limit.trafienia(dobre, ILE_PAR)}
          {premie > 0 && <strong className="ml-3 whitespace-nowrap text-[#6fdcff]">{T.limit.premiaRazem(premie)}</strong>}
          {czas !== null && (
            <span className="block">
              {T.limit.sredniCzas} <strong className="text-akcent">{naSekundy(czas)}</strong>
            </span>
          )}
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <UdostepnijWyscig data={data} przebieg={przebieg} seria={archiwum ? 0 : czytajSerie(data)} />
        {dzis !== data && !(dzisiejszy && czyKoniec(dzisiejszy)) ? (
          <button type="button" onClick={onNowe} className="przycisk min-h-16 text-3xl tytul">
            {T.ekranDnia.jedzWWyscigu}{numerWyscigu(dzis)}
          </button>
        ) : (
          <p className="text-center text-lg">
            {T.ekranDnia.nastepnyWyscigZa}{' '}
            <strong className="text-3xl tytul">
              <Odliczanie chwila={chwila} />
            </strong>
          </p>
        )}
      </section>

      <section>
        <h2 className="text-3xl tytul">{T.ekranDnia.przebiegWyscigu}</h2>
        {czyZgloszenia() && <p className="mt-1 text-lg leading-snug text-przygaszony">{T.ekranDnia.widziszBladWDanych}</p>}
        <ListaPar pary={pary} przebieg={przebieg} />
      </section>
      <Dziennik dzis={dzis} />
      {fakt && <Ciekawostka {...fakt} />}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={onArchiwum} className="przycisk przycisk-ciemny min-h-14 text-2xl tytul">
          {T.ekranDnia.archiwum}
        </button>
        <button type="button" onClick={onMenu} className="przycisk przycisk-ciemny min-h-14 text-2xl tytul">
          {T.ekranDnia.menu}
        </button>
      </div>
      <Maskotka mina={komplet ? 'szaleje' : dobre > ILE_PAR / 2 ? 'cieszy' : 'smuci'} />
    </main>
  )
}
