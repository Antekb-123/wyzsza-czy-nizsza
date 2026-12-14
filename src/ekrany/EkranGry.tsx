import { useCallback, useEffect, useState, type ReactNode } from 'react'
import type { Tryb } from '../gra/kategorie'
import type { Auto, Odpowiedz } from '../gra/typy'
import { dalej, nowaGra, odpowiedz, ujawnij, wartosc } from '../gra/zasady'
import { KartaAuta } from './KartaAuta'
import { Licznik } from './Licznik'
import { zPrzejsciem } from './ruch'

type Props = {
  auta: Auto[]
  tryb: Tryb
  rekord: number
  onMenu: () => void
  onKoniec: (tryb: Tryb, punkty: number, komplet: boolean) => void
}

export function EkranGry({ auta, tryb, rekord, onKoniec, onMenu }: Props) {
  const [gra, setGra] = useState(() => nowaGra(auta, tryb.kategorie))
  const { lewe, prawe, kategoria, punkty, faza, komplet } = gra
  const wynik = faza === 'dobrze' ? 'dobrze' : faza === 'zle' || faza === 'koniec' ? 'zle' : undefined
  const wartoscPrawego = wartosc(prawe, kategoria.id)!

  // Po odpowiedzi gracz ma chwilę, żeby zobaczyć wartość, potem gra idzie dalej.
  useEffect(() => {
    if (faza !== 'dobrze' && faza !== 'zle') return
    const zegar = setTimeout(() => zPrzejsciem(() => setGra(dalej)), faza === 'dobrze' ? 900 : 1900)
    return () => clearTimeout(zegar)
  }, [faza])

  useEffect(() => {
    if (faza === 'koniec') onKoniec(tryb, punkty, komplet)
  }, [faza, tryb, punkty, komplet, onKoniec])

  const koniecOdliczania = useCallback(() => setGra(ujawnij), [])
  const wybierz = (wybor: Odpowiedz) => setGra((g) => odpowiedz(g, wybor))
  const pokaz = (liczba: ReactNode) => (
    <p className="ml-auto text-6xl leading-none font-extrabold tabular-nums niski:text-5xl duzy:text-8xl">
      {liczba} <span className="text-3xl duzy:text-5xl">{kategoria.jednostka}</span>
    </p>
  )

  return (
    <main className="mx-auto flex h-dvh max-w-6xl flex-col gap-3 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-2 text-xl font-semibold">
        <p className="leading-none whitespace-nowrap">
          <strong key={punkty} className="wyskok inline-block text-3xl leading-none font-extrabold tabular-nums">
            {punkty}
          </strong>{' '}
          pkt
          <span className="block text-base leading-tight text-przygaszony tabular-nums">rekord {Math.max(rekord, punkty)}</span>
        </p>
        <p className="text-center leading-none font-extrabold text-balance text-akcent">{kategoria.nazwa}</p>
        <button type="button" onClick={onMenu} className="-my-1 -mr-2 min-h-11 cursor-pointer justify-self-end rounded-xl px-3 text-przygaszony hover:text-tekst">
          Menu
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 sm:flex-row">
        <KartaAuta auto={lewe} ukryjRok={kategoria.id === 'rok'}>{pokaz(kategoria.formatuj(wartosc(lewe, kategoria.id)!))}</KartaAuta>
        <KartaAuta auto={prawe} ukryjRok={kategoria.id === 'rok'} stan={wynik}>
          <div className="flex items-end justify-between gap-3">
            {wynik && <p className="wyskok text-3xl leading-none font-bold">{wynik === 'dobrze' ? 'Dobrze!' : 'Pudło!'}</p>}
            {faza === 'pytanie' && pokaz('?')}
            {faza === 'odliczanie' &&
              pokaz(<Licznik cel={wartoscPrawego} kategoria={kategoria} onKoniec={koniecOdliczania} />)}
            {wynik && pokaz(kategoria.formatuj(wartoscPrawego))}
          </div>
          {/* Wynik dla czytników ekranu, bez odczytywania każdej cyfry odliczania. */}
          <p aria-live="polite" className="sr-only">
            {wynik && `${wynik === 'dobrze' ? 'Dobrze' : 'Pudło'}: ${kategoria.formatuj(wartoscPrawego)} ${kategoria.jednostka}`}
          </p>
        </KartaAuta>
      </div>

      <p className="px-2 text-center text-lg leading-tight font-semibold text-balance">
        {kategoria.pytanie(`${prawe.marka} ${prawe.model}`, `${lewe.marka} ${lewe.model}`)}
      </p>
      <div className="grid grid-cols-2 gap-3">
        {(['mniej', 'wiecej'] as const).map((wybor) => (
          <button
            key={wybor}
            type="button"
            disabled={faza !== 'pytanie'}
            onClick={() => wybierz(wybor)}
            className={`przycisk min-h-20 flex-col niski:min-h-16 ${gra.wybor === wybor ? 'przycisk-wybrany' : ''}`}
          >
            <span className="text-3xl leading-none font-extrabold">
              <span aria-hidden="true">{wybor === 'wiecej' ? '▲' : '▼'}</span> {kategoria[wybor].duzy}
            </span>
            <span className="text-base font-semibold">{kategoria[wybor].maly}</span>
          </button>
        ))}
      </div>
    </main>
  )
}
