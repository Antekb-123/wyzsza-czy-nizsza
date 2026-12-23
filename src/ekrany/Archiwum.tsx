import { useState } from 'react'
import { czyKoniec, czytajWyscigi, ILE_PAR, punktyZ } from '../gra/dzien'
import { dlugaData, dniMiesiaca, nazwaDnia, nazwaMiesiaca, numerWyscigu, PIERWSZY_WYSCIG, przesunMiesiac } from '../gra/kalendarz'
import { czyDarmowa } from '../gra/sprzedaz'
import { Maskotka } from '../swiat/Maskotka'
import { Klodka } from './Klodka'
import { Naglowek } from './Naglowek'
import { T } from '../teksty'

type Props = { dzis: string; miesiac: string; onMiesiac: (miesiac: string) => void; onDzien: (data: string) => void; onOferta: () => void; onMenu: () => void }

/** Kalendarz wszystkich dotychczasowych wyścigów. */
export function Archiwum({ dzis, miesiac, onMiesiac, onDzien, onOferta, onMenu }: Props) {
  const [wyscigi] = useState(czytajWyscigi)
  const darmowa = czyDarmowa()
  const { puste, dni } = dniMiesiaca(miesiac)
  const zagrane = Object.values(wyscigi).filter(czyKoniec).length
  const strzalka = (o: number, znak: string, opis: string, wolno: boolean) => (
    <button
      type="button"
      disabled={!wolno}
      onClick={() => onMiesiac(przesunMiesiac(miesiac, o))}
      aria-label={opis}
      className="przycisk przycisk-ciemny size-11 text-3xl tytul"
    >
      {znak}
    </button>
  )

  return (
    <main className="panel relative mx-auto flex max-w-xl flex-col gap-5 p-3 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-5">
      <div className="px-2 sm:px-0">
        <Naglowek tytul={T.archiwum.archiwum} onPowrot={onMenu}>
          <p className="mt-2 text-xl leading-snug">
            {T.archiwum.zagraneWyscigi} {zagrane} {T.archiwum.z} {numerWyscigu(dzis)}.{' '}
            {darmowa ? T.archiwum.stareWyscigiZKlodka : T.archiwum.stareWyscigiMozeszOdrobic}
          </p>
        </Naglowek>
      </div>
      <section aria-labelledby="miesiac">
        <div className="flex items-center justify-between gap-2">
          {strzalka(-1, '‹', T.archiwum.poprzedniMiesiac, miesiac > PIERWSZY_WYSCIG.slice(0, 7))}
          <h2 id="miesiac" aria-live="polite" className="text-3xl leading-none tytul first-letter:uppercase">
            {nazwaMiesiaca(miesiac)}
          </h2>
          {strzalka(1, '›', T.archiwum.nastepnyMiesiac, miesiac < dzis.slice(0, 7))}
        </div>
        <div aria-hidden="true" className="mt-3 grid grid-cols-7 gap-1 text-center text-base text-przygaszony">
          {T.wspolne.dni.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <ol className="mt-1 grid grid-cols-7 gap-1">
          {dni.map((data, i) => {
            const styl = i === 0 ? { gridColumnStart: puste + 1 } : undefined
            const dzien = Number(data.slice(8))
            if (data < PIERWSZY_WYSCIG || data > dzis)
              return (
                <li key={data} style={styl} className="grid min-h-14 place-items-start justify-center pt-1 text-lg text-[#8078b0]">
                  {dzien}
                </li>
              )
            const wyscig = wyscigi[data]
            const koniec = wyscig && czyKoniec(wyscig)
            const punkty = koniec ? punktyZ(wyscig.przebieg) : 0
            const zamkniety = darmowa && !wyscig && data < dzis // zaczęty wyścig zawsze można dokończyć
            const stan = zamkniety ? T.archiwum.dostepnyWWersjiBez : koniec ? T.archiwum.twojWynikZ(punkty, ILE_PAR) : wyscig ? T.archiwum.przerwanyNaParze(wyscig.przebieg.length + 1) : T.archiwum.jeszczeNiezagrany
            return (
              <li key={data} style={styl}>
                <button
                  type="button"
                  onClick={() => (zamkniety ? onOferta() : onDzien(data))}
                  title={`${nazwaDnia(data)}, ${stan}`}
                  aria-label={T.archiwum.wyscig(numerWyscigu(data), dlugaData(data), nazwaDnia(data), stan)}
                  aria-current={data === dzis ? 'date' : undefined}
                  className={`flex min-h-14 w-full cursor-pointer flex-col items-center pt-1 leading-tight hover:brightness-125 ${koniec ? 'bg-[#14532d]' : 'bg-powierzchnia'} ${data === dzis ? 'outline-2 -outline-offset-2 outline-akcent' : ''}`}
                >
                  <span className="text-lg leading-tight">{dzien}</span>
                  <span className={`text-xl leading-tight tytul ${koniec ? 'text-dobrze' : 'text-akcent'}`}>
                    {zamkniety ? <Klodka className="mt-0.5 size-5" /> : koniec ? `${punkty}/${ILE_PAR}` : wyscig ? '…' : '▶'}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </section>
      <Maskotka mina="czeka" />
    </main>
  )
}
