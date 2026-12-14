import { useEffect, useState } from 'react'
import { formatuj, type Kategoria } from '../gra/kategorie'
import type { Auto, Odpowiedz } from '../gra/typy'
import { dalej, nowaGra, odpowiedz, wartosc } from '../gra/zasady'
import { KartaAuta } from './KartaAuta'

type Props = {
  auta: Auto[]
  kategoria: Kategoria
  rekord: number
  onKoniec: (punkty: number, komplet: boolean) => void
}

export function EkranGry({ auta, kategoria, rekord, onKoniec }: Props) {
  const [gra, setGra] = useState(() => nowaGra(auta, kategoria.id))
  const { lewe, prawe, punkty, faza } = gra
  const odkryte = faza !== 'pytanie'

  // Po odpowiedzi gracz ma chwilę, żeby zobaczyć wartość, potem gra idzie dalej.
  useEffect(() => {
    if (faza !== 'dobrze' && faza !== 'zle') return
    const zegar = setTimeout(() => setGra(dalej), faza === 'dobrze' ? 1300 : 2000)
    return () => clearTimeout(zegar)
  }, [faza])

  const komplet = wszystkieDobrze(punkty, auta, kategoria)
  useEffect(() => {
    if (faza === 'koniec') onKoniec(punkty, komplet)
  }, [faza, punkty, komplet, onKoniec])

  const wybierz = (wybor: Odpowiedz) => setGra((g) => odpowiedz(g, kategoria.id, wybor))
  const pokaz = (liczba: string) => (
    <p className="ml-auto text-6xl leading-none font-extrabold tabular-nums niski:text-5xl duzy:text-8xl">
      {liczba} <span className="text-3xl duzy:text-5xl">{kategoria.jednostka}</span>
    </p>
  )

  return (
    <main className="mx-auto flex h-dvh max-w-6xl flex-col gap-3 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="flex items-baseline justify-between px-2 text-xl font-semibold">
        <p>
          Punkty <strong className="text-3xl font-extrabold tabular-nums">{punkty}</strong>
        </p>
        <p className="text-przygaszony">
          Rekord <span className="tabular-nums">{Math.max(rekord, punkty)}</span>
        </p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 sm:flex-row">
        <KartaAuta auto={lewe}>{pokaz(formatuj(wartosc(lewe, kategoria.id)!))}</KartaAuta>
        <KartaAuta auto={prawe} stan={faza === 'dobrze' ? 'dobrze' : odkryte ? 'zle' : undefined}>
          <div aria-live="polite" className="flex items-end justify-between gap-3">
            {odkryte && <p className="text-3xl leading-none font-bold">{faza === 'dobrze' ? 'Dobrze!' : 'Pudło!'}</p>}
            {pokaz(odkryte ? formatuj(wartosc(prawe, kategoria.id)!) : '?')}
          </div>
        </KartaAuta>
      </div>

      <p className="px-2 text-center text-lg leading-tight font-semibold text-balance">
        {prawe.marka} {prawe.model} ma więcej czy mniej {kategoria.jednostka} niż {lewe.marka} {lewe.model}?
      </p>
      <div className="grid grid-cols-2 gap-3">
        {(['mniej', 'wiecej'] as const).map((wybor) => (
          <button
            key={wybor}
            type="button"
            disabled={odkryte}
            onClick={() => wybierz(wybor)}
            className="przycisk min-h-20 flex-col niski:min-h-16"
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

function wszystkieDobrze(punkty: number, auta: Auto[], kategoria: Kategoria): boolean {
  return punkty === auta.filter((a) => wartosc(a, kategoria.id) !== null).length - 1
}
