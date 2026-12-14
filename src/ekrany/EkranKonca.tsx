import { useState } from 'react'
import { Konfetti } from '../efekty/Konfetti'
import { PrzyciskDzwieku } from '../efekty/PrzyciskDzwieku'
import type { Kategoria, Tryb } from '../gra/kategorie'
import type { Auto } from '../gra/typy'
import { kopiuj, tekstWyniku } from '../gra/udostepnij'
import { wartosc } from '../gra/zasady'

export type Wynik = {
  tryb: Tryb
  punkty: number
  rekord: number
  nowyRekord: boolean
  komplet: boolean
  // Ostatnia para, żeby gracz zobaczył, na czym poległ.
  lewe: Auto
  prawe: Auto
  kategoria: Kategoria
}

type Props = { wynik: Wynik; onJeszczeRaz: () => void; onMenu: () => void }

export function EkranKonca({ wynik, onJeszczeRaz, onMenu }: Props) {
  const { tryb, punkty, rekord, nowyRekord, komplet, lewe, prawe, kategoria } = wynik
  const [stan, setStan] = useState<'gotowe' | 'skopiowano' | 'recznie'>('gotowe')
  const tekst = tekstWyniku(punkty, tryb.nazwa, window.location.origin + window.location.pathname)

  const udostepnij = async () => {
    if (!(await kopiuj(tekst))) return setStan('recznie')
    setStan('skopiowano')
    setTimeout(() => setStan('gotowe'), 2500)
  }

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-between gap-6 p-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:justify-center">
      {nowyRekord && <Konfetti />}
      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3">
        <PrzyciskDzwieku />
      </div>
      <div>
        <h1 className="text-4xl font-extrabold">{komplet ? 'Komplet! Znasz wszystkie auta' : 'Koniec gry'}</h1>
        <p className="text-2xl text-przygaszony">{tryb.nazwa}</p>
        <p className="wyskok mt-4 origin-left text-9xl leading-none font-extrabold tabular-nums">{punkty}</p>
        <p className={`mt-1 text-2xl ${nowyRekord ? 'text-akcent' : ''}`}>
          {nowyRekord ? 'pkt. To Twój nowy rekord!' : `pkt. Twój rekord: ${rekord}`}
        </p>

        {!komplet && (
          <dl className="mt-6 rounded-2xl bg-powierzchnia px-5 py-3 text-xl">
            {[lewe, prawe].map((auto) => (
              <div key={auto.id} className="flex items-baseline justify-between gap-4 py-1">
                <dt>
                  {auto.marka} {auto.model}
                </dt>
                <dd className="shrink-0 text-2xl font-extrabold tabular-nums">
                  {kategoria.formatuj(wartosc(auto, kategoria.id)!)} {kategoria.jednostka}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {stan === 'recznie' && (
          <label className="text-lg">
            Nie udało się skopiować. Zaznacz i skopiuj tekst:
            <textarea
              readOnly
              rows={3}
              value={tekst}
              onFocus={(e) => e.target.select()}
              className="mt-1 w-full rounded-2xl bg-powierzchnia p-3"
            />
          </label>
        )}
        <button type="button" onClick={onJeszczeRaz} className="przycisk min-h-20 text-3xl font-extrabold">
          Zagraj jeszcze raz
        </button>
        <button type="button" onClick={udostepnij} className="przycisk przycisk-ciemny min-h-16 text-2xl font-extrabold">
          <span aria-live="polite">{stan === 'skopiowano' ? 'Skopiowano! Wklej znajomym' : 'Udostępnij wynik'}</span>
        </button>
        <button type="button" onClick={onMenu} className="min-h-12 cursor-pointer rounded-xl text-xl font-semibold text-przygaszony hover:text-tekst">
          Zmień kategorię
        </button>
      </div>
    </main>
  )
}
