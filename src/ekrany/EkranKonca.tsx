import { Konfetti } from '../efekty/Konfetti'
import { PrzyciskDzwieku } from '../efekty/PrzyciskDzwieku'
import type { Fakt } from '../gra/ciekawostki'
import type { Tryb } from '../gra/kategorie'
import { tekstWyniku } from '../gra/udostepnij'
import type { Runda } from '../gra/zasady'
import { Ciekawostka } from './Ciekawostka'
import { KARA } from './EkranGry'
import { OstatniaPara } from './OstatniaPara'
import { PrzyciskUdostepniania } from './PrzyciskUdostepniania'

export type Wynik = {
  tryb: Tryb
  punkty: number
  rekord: number
  nowyRekord: boolean
  komplet: boolean
  pomylki: number
  fakt: Fakt | null
  para: Runda // ostatnia para, żeby gracz zobaczył, na czym poległ
}

type Props = { wynik: Wynik; onJeszczeRaz: () => void; onKategorie: () => void; onMenu: () => void }

export function EkranKonca({ wynik, onJeszczeRaz, onKategorie, onMenu }: Props) {
  const { tryb, punkty, rekord, nowyRekord, komplet, pomylki, para, fakt } = wynik
  return (
    <main className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-between gap-6 p-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:justify-center">
      {nowyRekord && <Konfetti />}
      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3">
        <PrzyciskDzwieku />
      </div>
      <div>
        <h1 className="text-4xl font-extrabold">{komplet ? 'Komplet! Auta się skończyły' : tryb.naCzas ? 'Koniec czasu' : 'Koniec gry'}</h1>
        <p className="text-2xl text-przygaszony">{tryb.pelnaNazwa}</p>
        <p className="wyskok mt-4 origin-left text-9xl leading-none font-extrabold tabular-nums">{punkty}</p>
        <p className={`mt-1 text-2xl ${nowyRekord ? 'text-akcent' : ''}`}>
          {nowyRekord ? 'pkt. To Twój nowy rekord!' : `pkt. Twój rekord: ${rekord}`}
        </p>

        {tryb.naCzas ? (
          <p className="mt-4 text-2xl">
            {pomylki === 0 ? 'Bez żadnej pomyłki!' : `Pomyłki: ${pomylki} (−${(pomylki * KARA) / 1000} s)`}
          </p>
        ) : (
          !komplet && <OstatniaPara {...para} />
        )}
        {fakt && <Ciekawostka {...fakt} />}
      </div>

      <div className="flex flex-col gap-3">
        <button type="button" onClick={onJeszczeRaz} className="przycisk min-h-20 text-3xl font-extrabold">
          Zagraj jeszcze raz
        </button>
        <PrzyciskUdostepniania tekst={tekstWyniku(punkty, tryb.pelnaNazwa)} className="przycisk-ciemny" />
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={onKategorie} className="min-h-12 cursor-pointer rounded-xl text-xl font-semibold text-przygaszony hover:text-tekst">
            Zmień kategorię
          </button>
          <button type="button" onClick={onMenu} className="min-h-12 cursor-pointer rounded-xl text-xl font-semibold text-przygaszony hover:text-tekst">
            Menu
          </button>
        </div>
      </div>
    </main>
  )
}
