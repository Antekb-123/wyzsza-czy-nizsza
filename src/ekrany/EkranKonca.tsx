import { Konfetti } from '../efekty/Konfetti'
import { PrzyciskDzwieku } from '../efekty/PrzyciskDzwieku'
import { Maskotka } from '../swiat/Maskotka'
import type { Fakt } from '../gra/ciekawostki'
import type { Tryb } from '../gra/kategorie'
import { tekstWyniku } from '../gra/udostepnij'
import type { Runda } from '../gra/zasady'
import { Ciekawostka } from './Ciekawostka'
import { KARA } from './EkranGry'
import { LimitGier } from './LimitGier'
import { OstatniaPara } from './OstatniaPara'
import { Wyswietlacz } from './Wyswietlacz'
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

type Props = { wynik: Wynik; onJeszczeRaz: () => void; onOferta: () => void; onKategorie: () => void; onMenu: () => void }

export function EkranKonca({ wynik, onJeszczeRaz, onOferta, onKategorie, onMenu }: Props) {
  const { tryb, punkty, rekord, nowyRekord, komplet, pomylki, para, fakt } = wynik
  return (
    <main className="panel relative mx-auto flex max-w-md flex-col justify-between gap-6 p-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:justify-center">
      {nowyRekord && <Konfetti />}
      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3">
        <PrzyciskDzwieku />
      </div>
      <div>
        <h1 className="text-4xl tytul">{komplet ? 'Komplet! Auta się skończyły' : tryb.naCzas ? 'Koniec czasu' : 'Koniec gry'}</h1>
        <p className="text-2xl text-przygaszony">{tryb.pelnaNazwa}</p>
        <p className="ramka-led wyskok mx-1 mt-5 w-fit origin-left px-4 py-3 text-8xl leading-none">
          <Wyswietlacz liczba={punkty} miejsca={2} />
        </p>
        <p className={`mt-3 text-2xl ${nowyRekord ? 'text-akcent' : ''}`}>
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
        <LimitGier onOferta={onOferta}>
          <button type="button" onClick={onJeszczeRaz} className="przycisk min-h-20 text-3xl tytul">
            Zagraj jeszcze raz
          </button>
        </LimitGier>
        <PrzyciskUdostepniania tekst={tekstWyniku(punkty, tryb.pelnaNazwa)} className="przycisk-ciemny" />
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={onKategorie} className="min-h-12 cursor-pointer text-xl font-semibold text-przygaszony hover:text-tekst">
            Zmień kategorię
          </button>
          <button type="button" onClick={onMenu} className="min-h-12 cursor-pointer text-xl font-semibold text-przygaszony hover:text-tekst">
            Menu
          </button>
        </div>
      </div>
      <Maskotka mina={nowyRekord || komplet ? 'szaleje' : punkty > 0 ? 'cieszy' : 'smuci'} />
    </main>
  )
}
