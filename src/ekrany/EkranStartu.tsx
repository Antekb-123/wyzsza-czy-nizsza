import { useEffect } from 'react'
import { wczytajZawczasu } from '../efekty/zdjecia'
import { PrzyciskDzwieku } from '../efekty/PrzyciskDzwieku'
import { Maskotka } from '../swiat/Maskotka'
import { dzienPolski } from '../gra/czas'
import { czyKoniec, czytajSerie, czytajWyscig, ILE_PAR, paryDnia, punktyZ } from '../gra/dzien'
import { dlugaData, nazwaDnia, numerWyscigu } from '../gra/kalendarz'
import { ileDni } from '../gra/udostepnij'
import { Neon } from './Neon'
import { Odliczanie } from './Odliczanie'
import { useZegar } from './useZegar'
import { T } from '../teksty'

type Props = { onDzien: () => void; onBezKonca: () => void; onNaCzas: () => void; onProfil: () => void; onGaraz: () => void; onArchiwum: () => void; onPomoc: () => void }

export function EkranStartu({ onDzien, onBezKonca, onNaCzas, onProfil, onGaraz, onArchiwum, onPomoc }: Props) {
  const chwila = useZegar() // dzięki temu po północy przycisk sam się odblokuje
  const dzis = dzienPolski(chwila)
  const wyscig = czytajWyscig(dzis)
  const koniec = wyscig !== null && czyKoniec(wyscig)
  const seria = czytajSerie(dzis)
  const nrPary = koniec ? null : (wyscig?.przebieg.length ?? 0)
  useEffect(() => {
    if (nrPary === null) return
    const { lewe, prawe } = paryDnia(dzis)[nrPary]
    wczytajZawczasu([lewe, prawe])
  }, [dzis, nrPary])

  return (
    <main className="relative mx-auto flex min-h-[calc(100dvh-var(--reklama,0px))] max-w-md flex-col justify-between gap-3 p-5 pt-[max(2rem,env(safe-area-inset-top))] malutki:gap-2 malutki:pt-[max(1.25rem,env(safe-area-inset-top))] pb-[calc(5rem+env(safe-area-inset-bottom))] niski:pb-[max(1rem,env(safe-area-inset-bottom))] sm:min-h-0 sm:pb-5">
      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 flex">
        <button
          type="button"
          onClick={onPomoc}
          aria-label={T.ekranStartu.jakGrac}
          className="grid size-11 shrink-0 cursor-pointer place-items-center text-3xl leading-none tytul text-przygaszony hover:text-tekst"
        >
          ?
        </button>
        <button
          type="button"
          onClick={onProfil}
          aria-label={T.ekranStartu.profil}
          className="grid size-11 shrink-0 cursor-pointer place-items-center text-przygaszony hover:text-tekst"
        >
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="8" r="4" fill="currentColor" />
            <path d="M4 20c1-4 4-6 8-6s7 2 8 6" />
          </svg>
        </button>
        <PrzyciskDzwieku />
      </div>
      <div className="mt-7 text-center">
        <Neon />
        <p className="mx-auto mt-4 w-fit bg-[#0f0b26cc] px-3 py-1 text-xl leading-snug niski:text-lg malutki:hidden">{T.ekranStartu.dwaAutaJednoPytanie}</p>
        {seria > 0 && <p className="mx-auto mt-2 w-fit bg-[#0f0b26cc] px-3 text-2xl tytul text-akcent malutki:mt-1 malutki:text-xl">{T.ekranStartu.seria} {ileDni(seria)}</p>}
      </div>

      <div className="flex flex-col gap-3 malutki:gap-2">
        <section aria-labelledby="wyscig-dnia" className="ramka-led mx-1 px-4 pt-3 pb-3 text-center malutki:pt-2 malutki:pb-1">
          <h2 id="wyscig-dnia" className="text-5xl leading-none tytul text-akcent niski:text-4xl">
            {T.ekranStartu.wyscig}{numerWyscigu(dzis)}
          </h2>
          <p className="mt-1 text-lg leading-tight">
            {nazwaDnia(dzis)} <span className="text-przygaszony">· {dlugaData(dzis)}</span>
          </p>
          {koniec && (
            <p className="mt-2 text-lg leading-tight font-bold malutki:mt-1">
              <span className="text-dobrze">
                {T.ekranStartu.twojWynik} {punktyZ(wyscig.przebieg)} {T.wspolne.pkt}
              </span>
              <span className="font-semibold text-przygaszony">
                {' '}
                {T.ekranStartu.nastepnyZa} <Odliczanie chwila={chwila} />
              </span>
            </p>
          )}
          <button
            type="button"
            onClick={onDzien}
            className={`przycisk mt-3 min-h-16 w-[calc(100%-8px)] flex-col px-4 malutki:mt-2 malutki:min-h-12 ${koniec ? 'przycisk-ciemny' : ''}`}
          >
            <span className="text-3xl leading-none tytul">{koniec ? T.ekranStartu.wynik : wyscig ? T.ekranStartu.jedzDalej : T.ekranStartu.startuj}</span>
            {!koniec && (
              <span className="text-lg leading-tight font-semibold">
                {wyscig ? T.ekranStartu.paraZ(wyscig.przebieg.length + 1, ILE_PAR) : T.ekranStartu.parJednaProbaDziennie(ILE_PAR)}
              </span>
            )}
          </button>
        </section>
        <button type="button" onClick={onBezKonca} className={`przycisk min-h-20 flex-col gap-1 px-5 niski:min-h-16 ${koniec ? '' : 'przycisk-roz'}`}>
          <span className="text-3xl leading-none tytul">{T.ekranStartu.graBezKonca}</span>
          <span className="text-lg leading-tight font-semibold">{T.ekranStartu.wybierzPaczkeIBij}</span>
        </button>
        <button type="button" onClick={onNaCzas} className="przycisk przycisk-cyjan min-h-18 flex-col px-5 niski:min-h-14">
          <span className="text-3xl leading-none tytul">{T.ekranStartu.naCzas}</span>
          <span className="text-lg leading-tight font-semibold">{T.ekranStartu.t60SekundIleZdazysz}</span>
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onGaraz} className="przycisk przycisk-ciemny min-h-14 flex-col text-2xl leading-none tytul malutki:min-h-11">
            {T.ekranStartu.mojGaraz}
          </button>
          <button type="button" onClick={onArchiwum} className="przycisk przycisk-ciemny min-h-14 text-2xl leading-none tytul malutki:min-h-11">
            {T.ekranStartu.archiwum}
          </button>
        </div>
      </div>
      <Maskotka mina="czeka" className="max-sm:niski:hidden" />
    </main>
  )
}
