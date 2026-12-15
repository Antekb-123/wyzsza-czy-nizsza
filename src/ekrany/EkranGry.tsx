import { useCallback, useEffect, useEffectEvent, useState, type CSSProperties, type ReactNode } from 'react'
import { dzwiek, wibruj } from '../efekty/dzwiek'
import { PrzyciskDzwieku } from '../efekty/PrzyciskDzwieku'
import { zPrzejsciem } from '../efekty/ruch'
import { zanotujAuta, zanotujOdpowiedz } from '../gra/statystyki'
import type { Odpowiedz } from '../gra/typy'
import { czyTrafi, dalej, type Gra, koniecCzasu, odpowiedz, pomin, ujawnij, uzyjPodpowiedzi, wartosc } from '../gra/zasady'
import { KartaAuta } from './KartaAuta'
import { PasekJokerow } from './PasekJokerow'
import { Licznik } from './Licznik'
import { ZegarGry } from './ZegarGry'

const CO_ILE_SERIA = 5
export const CZAS_GRY = 60_000
export const KARA = 5_000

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
  const [start] = useState(() => Date.now())
  const { lewe, prawe, kategoria, punkty, faza, naCzas } = gra
  const wynik =
    faza === 'dobrze' || gra.komplet ? 'dobrze' : faza === 'zle' || (faza === 'koniec' && !naCzas) ? 'zle' : undefined
  const wartoscPrawego = wartosc(prawe, kategoria.id)!

  useEffect(() => zanotujAuta([lewe.id, prawe.id]), [lewe.id, prawe.id])

  const seria = faza === 'dobrze' && gra.seria % CO_ILE_SERIA === 0

  // Na czas wszystko dzieje się szybciej, bo zegar nie staje.
  const ileWyniku = naCzas ? (faza === 'zle' ? 700 : 450) : faza === 'zle' ? 1900 : seria ? 1200 : 900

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
    const zegar = setTimeout(() => zPrzejsciem(() => setGra(dalej)), ileWyniku)
    return () => clearTimeout(zegar)
  }, [faza, ileWyniku])

  const zakoncz = useEffectEvent(() => onKoniec(gra))
  useEffect(() => {
    if (faza === 'koniec') zakoncz()
  }, [faza])

  const koniecOdliczania = useCallback(() => setGra(ujawnij), [])
  const wybierz = (wybor: Odpowiedz) => {
    if (faza !== 'pytanie') return
    dzwiek.klik()
    const dobrze = czyTrafi(gra, wybor)
    zanotujOdpowiedz(prawe.id, dobrze)
    onOdpowiedz?.(punkty, dobrze)
    setGra((g) => odpowiedz(g, wybor))
  }
  const joker = (uzyj: (gra: Gra) => Gra) => {
    dzwiek.klik()
    zPrzejsciem(() => setGra(uzyj))
  }
  const przedzial = gra.podpowiedz?.map(kategoria.formatuj).join('–')
  // `tekst` to najdłuższa wersja napisu: od niej zależy rozmiar, żeby duża cena zmieściła się na karcie.
  const pokaz = (tekst: string, liczba: ReactNode = tekst, klasa = '') => (
    <p
      className={`${klasa} tytul ml-auto text-right leading-[0.85] whitespace-nowrap tabular-nums text-[min(5.25rem,var(--miesci))] niski:text-[min(3.5rem,var(--miesci))] niski:-mt-5 malutki:text-[min(3.25rem,var(--miesci))] duzy:text-[min(9rem,var(--miesci))]`}
      style={{ color: kategoria.kolor, '--miesci': `${230 / (tekst.length + kategoria.jednostka.length / 2 + 1)}cqw` } as CSSProperties}
    >
      {liczba} <span className="text-[0.5em]">{kategoria.jednostka}</span>
    </p>
  )

  return (
    <>
      {wynik && <div aria-hidden="true" className={`blysk ${wynik === 'dobrze' ? 'bg-[#22c55e]' : 'bg-[#ff1f1f]'}`} />}
      {seria && (
        <p role="status" aria-label={`Seria ${gra.seria}`} className="seria" style={{ animationDuration: `${Math.min(ileWyniku, 1100)}ms` }}>
          🔥 x{gra.seria}
        </p>
      )}
      {faza === 'zle' && gra.uratowany && (
        <p role="status" className="seria text-4xl!" style={{ animationDuration: `${Math.min(ileWyniku, 1100)}ms` }}>
          {naCzas ? `−${KARA / 1000} s` : '❤️ Druga szansa!'}
        </p>
      )}
      <main className={`${wynik === 'zle' ? 'wstrzas' : ''} mx-auto flex h-dvh max-w-6xl flex-col gap-3 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]`}>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-2 text-xl font-semibold">
          <p className="leading-none whitespace-nowrap">
            <strong key={punkty} className="wyskok inline-block text-3xl leading-none tytul tabular-nums">
              {punkty}
            </strong>
            {zIlu ? `/${zIlu}` : ' pkt'}
            <span className="block text-base leading-tight text-przygaszony tabular-nums">{podpis(punkty)}</span>
          </p>
          <p className="text-center leading-none tytul text-2xl text-balance" style={{ color: kategoria.kolor }}>{kategoria.nazwa}</p>
          <div className="-my-1 -mr-2 flex items-center justify-self-end">
            <button type="button" onClick={onMenu} className="min-h-11 cursor-pointer rounded-xl px-3 text-przygaszony hover:text-tekst">
              Menu
            </button>
            <PrzyciskDzwieku />
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-3 sm:flex-row">
          <KartaAuta key={lewe.id} auto={lewe} szybko={naCzas} ukryjRok={kategoria.id === 'rok'}>{pokaz(kategoria.formatuj(wartosc(lewe, kategoria.id)!))}</KartaAuta>
          <KartaAuta key={prawe.id} auto={prawe} szybko={naCzas} ukryjRok={kategoria.id === 'rok'} stan={wynik}>
            {faza === 'pytanie' && (przedzial ? pokaz(przedzial, przedzial, 'wyskok origin-right') : pokaz('?'))}
            {faza === 'odliczanie' &&
              pokaz(
                kategoria.formatuj(wartoscPrawego),
                <Licznik cel={wartoscPrawego} kategoria={kategoria} szybko={naCzas} onKoniec={koniecOdliczania} />,
              )}
            {wynik && pokaz(kategoria.formatuj(wartoscPrawego))}
            {/* Wynik dla czytników ekranu, bez odczytywania każdej cyfry odliczania. */}
            <p aria-live="polite" className="sr-only">
              {wynik && `${wynik === 'dobrze' ? 'Dobrze' : 'Pudło'}: ${kategoria.formatuj(wartoscPrawego)} ${kategoria.jednostka}`}
            </p>
          </KartaAuta>
        </div>

        {naCzas && (
          <ZegarGry koniec={start + CZAS_GRY - gra.pomylki * KARA} calosc={CZAS_GRY} onKoniec={() => setGra(koniecCzasu)} />
        )}
        {gra.jokery && (
          <PasekJokerow
            jokery={gra.jokery}
            aktywne={faza === 'pytanie'}
            onPodpowiedz={() => joker(uzyjPodpowiedzi)}
            onPomin={() => joker(pomin)}
          />
        )}
        <p className="px-2 text-center text-lg leading-tight font-semibold text-balance niski:text-base niski:leading-tight">
          {kategoria.pytanie(`${prawe.marka} ${prawe.model}`, `${lewe.marka} ${lewe.model}`)}
        </p>
        <div className="grid grid-cols-2 gap-3">
          {(['mniej', 'wiecej'] as const).map((wybor) => (
            <button
              key={wybor}
              type="button"
              disabled={faza !== 'pytanie'}
              onClick={() => wybierz(wybor)}
              className={`przycisk min-h-20 gap-2 text-left max-[350px]:gap-1 niski:min-h-16 ${gra.wybor === wybor ? 'przycisk-wybrany' : ''}`}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className={`size-8 shrink-0 max-[350px]:size-6 duzy:size-9 fill-current ${wybor === 'mniej' ? 'rotate-180' : ''}`}>
                <path d="M12 2 23 14h-7v8H8v-8H1z" />
              </svg>
              <span>
                <span className="tytul block text-4xl leading-[0.9]">{kategoria[wybor].duzy}</span>
                <span className="block text-sm leading-tight max-[350px]:text-xs">{kategoria[wybor].maly}</span>
              </span>
            </button>
          ))}
        </div>
      </main>
    </>
  )
}
