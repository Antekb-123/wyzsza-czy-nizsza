import { useCallback, useEffect, useEffectEvent, useState, type ReactNode } from 'react'
import { dzwiek, wibruj } from '../efekty/dzwiek'
import { PrzyciskDzwieku } from '../efekty/PrzyciskDzwieku'
import { zPrzejsciem } from '../efekty/ruch'
import type { Odpowiedz } from '../gra/typy'
import { czyTrafi, dalej, type Gra, odpowiedz, pomin, ujawnij, uzyjPodpowiedzi, wartosc } from '../gra/zasady'
import { KartaAuta } from './KartaAuta'
import { PasekJokerow } from './PasekJokerow'
import { Licznik } from './Licznik'

const CO_ILE_SERIA = 5

type Props = {
  nowa: () => Gra
  podpis: (punkty: number) => string // mały napis pod punktami
  zIlu?: number // gdy gra ma ustaloną liczbę par
  onOdpowiedz?: (punktyPrzed: number, dobrze: boolean) => void // od razu po kliknięciu
  onKoniec: (gra: Gra) => void
  onMenu: () => void
}

export function EkranGry({ nowa, podpis, zIlu, onOdpowiedz, onKoniec, onMenu }: Props) {
  const [gra, setGra] = useState(nowa)
  const { lewe, prawe, kategoria, punkty, faza } = gra
  const wynik = faza === 'dobrze' || gra.komplet ? 'dobrze' : faza === 'zle' || faza === 'koniec' ? 'zle' : undefined
  const wartoscPrawego = wartosc(prawe, kategoria.id)!

  const seria = faza === 'dobrze' && gra.seria % CO_ILE_SERIA === 0

  useEffect(() => {
    if (faza === 'dobrze') dzwiek.dobrze()
    if (faza === 'zle') {
      dzwiek.zle()
      wibruj(200)
    }
  }, [faza])

  // Po odpowiedzi gracz ma chwilę, żeby zobaczyć wartość, potem gra idzie dalej.
  useEffect(() => {
    if (faza !== 'dobrze' && faza !== 'zle') return
    const zegar = setTimeout(() => zPrzejsciem(() => setGra(dalej)), faza === 'zle' ? 1900 : seria ? 1200 : 900)
    return () => clearTimeout(zegar)
  }, [faza, seria])

  const zakoncz = useEffectEvent(() => onKoniec(gra))
  useEffect(() => {
    if (faza === 'koniec') zakoncz()
  }, [faza])

  const koniecOdliczania = useCallback(() => setGra(ujawnij), [])
  const wybierz = (wybor: Odpowiedz) => {
    if (faza !== 'pytanie') return
    dzwiek.klik()
    onOdpowiedz?.(punkty, czyTrafi(gra, wybor))
    setGra((g) => odpowiedz(g, wybor))
  }
  const joker = (uzyj: (gra: Gra) => Gra) => {
    dzwiek.klik()
    zPrzejsciem(() => setGra(uzyj))
  }
  const przedzial = gra.podpowiedz?.map(kategoria.formatuj).join('–')
  const pokaz = (liczba: ReactNode, rozmiar = 'text-6xl niski:text-5xl duzy:text-8xl') => (
    <p className={`${rozmiar} ml-auto leading-none font-extrabold tabular-nums`}>
      {liczba} <span className="text-3xl duzy:text-5xl">{kategoria.jednostka}</span>
    </p>
  )

  return (
    <>
      {wynik && <div aria-hidden="true" className={`blysk ${wynik === 'dobrze' ? 'bg-[#22c55e]' : 'bg-[#ff1f1f]'}`} />}
      {seria && (
        <p role="status" aria-label={`Seria ${gra.seria}`} className="seria">
          🔥 x{gra.seria}
        </p>
      )}
      {faza === 'zle' && gra.uratowany && (
        <p role="status" className="seria text-4xl!">
          ❤️ Druga szansa!
        </p>
      )}
      <main className={`${wynik === 'zle' ? 'wstrzas' : ''} mx-auto flex h-dvh max-w-6xl flex-col gap-3 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]`}>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-2 text-xl font-semibold">
          <p className="leading-none whitespace-nowrap">
            <strong key={punkty} className="wyskok inline-block text-3xl leading-none font-extrabold tabular-nums">
              {punkty}
            </strong>
            {zIlu ? `/${zIlu}` : ' pkt'}
            <span className="block text-base leading-tight text-przygaszony tabular-nums">{podpis(punkty)}</span>
          </p>
          <p className="text-center leading-none font-extrabold text-balance text-akcent">{kategoria.nazwa}</p>
          <div className="-my-1 -mr-2 flex items-center justify-self-end">
            <button type="button" onClick={onMenu} className="min-h-11 cursor-pointer rounded-xl px-3 text-przygaszony hover:text-tekst">
              Menu
            </button>
            <PrzyciskDzwieku />
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-3 sm:flex-row">
          <KartaAuta auto={lewe} ukryjRok={kategoria.id === 'rok'}>{pokaz(kategoria.formatuj(wartosc(lewe, kategoria.id)!))}</KartaAuta>
          <KartaAuta auto={prawe} ukryjRok={kategoria.id === 'rok'} stan={wynik}>
            <div className="flex items-end justify-between gap-3">
              {wynik && <p className="wyskok text-3xl leading-none font-bold">{wynik === 'dobrze' ? 'Dobrze!' : 'Pudło!'}</p>}
              {faza === 'pytanie' &&
                (przedzial
                  ? // Przedział w milionach jest długi, więc na telefonie dostaje mniejsze litery.
                    pokaz(przedzial, `wyskok origin-right whitespace-nowrap duzy:text-5xl ${przedzial.length > 16 ? 'text-2xl' : 'text-4xl'}`)
                  : pokaz('?'))}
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

        {gra.jokery && (
          <PasekJokerow
            jokery={gra.jokery}
            aktywne={faza === 'pytanie'}
            onPodpowiedz={() => joker(uzyjPodpowiedzi)}
            onPomin={() => joker(pomin)}
          />
        )}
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
    </>
  )
}
