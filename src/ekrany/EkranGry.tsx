import { useCallback, useEffect, useEffectEvent, useState, type CSSProperties, type ReactNode } from 'react'
import { dzwiek, wibruj } from '../efekty/dzwiek'
import { PrzyciskDzwieku } from '../efekty/PrzyciskDzwieku'
import { zPrzejsciem } from '../efekty/ruch'
import { zanotujAuta, zanotujOdpowiedz } from '../gra/statystyki'
import type { Odpowiedz } from '../gra/typy'
import { czyTrafi, dalej, type Gra, koniecCzasu, odpowiedz, pomin, ujawnij, uzyjPodpowiedzi, wartosc } from '../gra/zasady'
import { czyNagrywanie } from '../gra/nagrywanie'
import { IkonaKategorii } from './IkonaKategorii'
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
  // `tekst` to najdłuższa wersja napisu: od niej zależy rozmiar liter, żeby duża cena zmieściła się obok nazwy.
  const pokaz = (tekst: string, liczba: ReactNode = tekst, klasa = '') => (
    <div className="karta-wartosc" style={{ color: kategoria.kolor }}>
      <p className={`karta-liczba tytul ${klasa}`}>
        {liczba} <span className="text-[0.5em]">{kategoria.jednostka}</span>
      </p>
      <p className="karta-etykieta">
        <IkonaKategorii kategoria={kategoria} /> {kategoria.etykieta}
      </p>
    </div>
  )
  // Szerokość napisu w Bebas Neue: znak to ok. 0,41 wysokości, spacja mniej, jednostka jest o połowę mniejsza.
  const szerokosc = (tekst: string) =>
    [...tekst].reduce((suma, znak) => suma + (/\s/.test(znak) ? 0.18 : 0.41), 0) + kategoria.jednostka.length * 0.21 + 0.2
  const tekstLewego = kategoria.formatuj(wartosc(lewe, kategoria.id)!)
  const tekstPrawego = faza === 'pytanie' ? (przedzial ?? '?') : kategoria.formatuj(wartoscPrawego)
  const [przed, wyroznione, po] = kategoria.pytanie

  return (
    <div className="ekran-gry">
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
      <main className={`gra ${wynik === 'zle' ? 'wstrzas' : ''} ${czyNagrywanie ? 'gra-nagrywanie' : ''}`} style={{ '--kategoria': kategoria.kolor } as CSSProperties}>
        <div className="gra-pasek">
          <p className="gra-punkty">
            <strong key={punkty} className="wyskok tytul">
              {punkty}
            </strong>
            {zIlu ? `/${zIlu}` : ' pkt'}
            <span>{podpis(punkty)}</span>
          </p>
          {gra.jokery && (
            <PasekJokerow
              jokery={gra.jokery}
              aktywne={faza === 'pytanie'}
              onPodpowiedz={() => joker(uzyjPodpowiedzi)}
              onPomin={() => joker(pomin)}
            />
          )}
          {!czyNagrywanie && (
            <div className="-mr-2 flex items-center">
              <button type="button" onClick={onMenu} className="min-h-11 cursor-pointer rounded-xl px-2 text-lg text-przygaszony hover:text-tekst">
                Menu
              </button>
              <PrzyciskDzwieku />
            </div>
          )}
        </div>
        {naCzas && (
          <div className="gra-zegar">
            <ZegarGry koniec={start + CZAS_GRY - gra.pomylki * KARA} calosc={CZAS_GRY} onKoniec={() => setGra(koniecCzasu)} />
          </div>
        )}

        <div className="gra-lewe">
          <KartaAuta key={lewe.id} auto={lewe} szybko={naCzas} ukryjRok={kategoria.id === 'rok'} szerokosc={szerokosc(tekstLewego)}>
            {pokaz(tekstLewego)}
          </KartaAuta>
        </div>

        <div className="gra-pytanie">
          <IkonaKategorii kategoria={kategoria} />
          <div>
            <h1 className="tytul">
              {prawe.marka} {prawe.model}
              {przed.startsWith(':') ? przed : ` ${przed} `}
              <em>{wyroznione}</em>
              {po === '?' ? po : ` ${po}`}
            </h1>
            <p>
              niż {lewe.marka} {lewe.model}
              {kategoria.wskazowka && (
                <>
                  {' · '}
                  <strong>{kategoria.wskazowka}</strong>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="gra-prawe">
          <KartaAuta key={prawe.id} auto={prawe} szybko={naCzas} ukryjRok={kategoria.id === 'rok'} stan={wynik} szerokosc={szerokosc(tekstPrawego)}>
            {faza === 'odliczanie'
              ? pokaz(tekstPrawego, <Licznik cel={wartoscPrawego} kategoria={kategoria} szybko={naCzas} onKoniec={koniecOdliczania} />)
              : pokaz(tekstPrawego, tekstPrawego, faza === 'pytanie' && przedzial ? 'wyskok origin-right' : '')}
            {/* Wynik dla czytników ekranu, bez odczytywania każdej cyfry odliczania. */}
            <p aria-live="polite" className="sr-only">
              {wynik && `${wynik === 'dobrze' ? 'Dobrze' : 'Pudło'}: ${kategoria.formatuj(wartoscPrawego)} ${kategoria.jednostka}`}
            </p>
          </KartaAuta>
        </div>

        <div className="gra-przyciski">
          {(['mniej', 'wiecej'] as const).map((wybor) => (
            <button
              key={wybor}
              type="button"
              disabled={faza !== 'pytanie'}
              onClick={() => wybierz(wybor)}
              className={`przycisk przycisk-${wybor} ${gra.wybor === wybor ? 'przycisk-wybrany' : ''}`}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                <path d="M12 2 23 14h-7v8H8v-8H1z" />
              </svg>
              <span>
                <span className="tytul block">{kategoria[wybor].duzy}</span>
                <small>{kategoria[wybor].maly}</small>
              </span>
            </button>
          ))}
        </div>
      </main>
    </div>
  )
}
