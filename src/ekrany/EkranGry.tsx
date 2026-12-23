import { useCallback, useEffect, useEffectEvent, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { dzwiek, wibruj } from '../efekty/dzwiek'
import { PrzyciskDzwieku } from '../efekty/PrzyciskDzwieku'
import { malyRuch, zPrzejsciem } from '../efekty/ruch'
import { zanotujAuta, zanotujOdpowiedz } from '../gra/statystyki'
import type { Odpowiedz } from '../gra/typy'
import { czyTrafi, dalej, type Gra, koniecCzasu, odpowiedz, pomin, type Przejazd, ujawnij, uzyjPodpowiedzi, wartosc } from '../gra/zasady'
import { szerokoscNapisu } from '../gra/litery'
import { czyNagrywanie } from '../gra/nagrywanie'
import { Maskotka } from '../swiat/Maskotka'
import { IkonaKategorii } from './IkonaKategorii'
import { KartaAuta } from './KartaAuta'
import { PasekJokerow } from './PasekJokerow'
import { Licznik } from './Licznik'
import { Obrotomierz, Wyswietlacz } from './Wyswietlacz'
import { Swiatla } from './Swiatla'
import { ZegarGry } from './ZegarGry'
import { T } from '../teksty'

const CO_ILE_SERIA = 5
export const CZAS_GRY = 60_000
export const KARA = 5_000

type Props = {
  nowa: () => Gra
  rekord?: number // brak = wyścig dnia
  zIlu?: number // gdy gra ma ustaloną liczbę par
  onPierwsza?: () => void // raz na grę, po pierwszej odpowiedzi
  onOdpowiedz?: (przebieg: Przejazd[]) => void // od razu po kliknięciu
  onKoniec: (gra: Gra) => void
  onMenu: () => void
}

export function EkranGry({ nowa, rekord, zIlu, onPierwsza, onOdpowiedz, onKoniec, onMenu }: Props) {
  const [gra, setGra] = useState(nowa)
  const [start] = useState(() => Date.now())
  const zaczeta = useRef(false)
  const { lewe, prawe, kategoria, punkty, faza, naCzas } = gra
  const wynik =
    faza === 'dobrze' || gra.komplet || (faza === 'koniec' && gra.przebieg.at(-1)?.dobrze) ? 'dobrze' : faza === 'zle' || (faza === 'koniec' && !naCzas) ? 'zle' : undefined
  const wartoscPrawego = wartosc(prawe, kategoria.id)!

  useEffect(() => zanotujAuta([lewe.id, prawe.id]), [lewe.id, prawe.id])

  const seria = faza === 'dobrze' && gra.seria % CO_ILE_SERIA === 0

  // Na czas wszystko dzieje się szybciej, bo zegar nie staje.
  const ileWyniku = naCzas ? (faza === 'zle' ? 700 : 450) : faza === 'zle' ? (gra.rundy ? 1400 : 1900) : seria ? 1200 : 900

  const nowyRekord = !!rekord && punkty > rekord
  const mina = wynik === 'dobrze' ? (nowyRekord || gra.komplet ? 'szaleje' : 'cieszy') : wynik === 'zle' ? 'smuci' : 'czeka'

  // Co ile zapala się kolejne światło. Po trzecim (zielonym) rusza liczenie wartości.
  const krokSwiatel = malyRuch() ? 0 : naCzas ? 90 : 260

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
    dzwiek.swiatla(krokSwiatel)
    const dobrze = czyTrafi(gra, wybor)
    zanotujOdpowiedz(prawe.id, dobrze)
    if (!zaczeta.current) onPierwsza?.()
    zaczeta.current = true
    onOdpowiedz?.([...gra.przebieg, { wybor, dobrze }])
    setGra((g) => odpowiedz(g, wybor))
  }
  const joker = (uzyj: (gra: Gra) => Gra) => {
    dzwiek.klik()
    zPrzejsciem(() => setGra(uzyj))
  }
  // Po odsłonięciu wyniku przebieg zawiera już bieżącą parę.
  const nrPary = gra.przebieg.length + (faza === 'pytanie' || faza === 'odliczanie' ? 1 : 0)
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
  // Jednostka jest o połowę mniejsza niż liczba.
  const szerokosc = (tekst: string) => szerokoscNapisu(tekst) + szerokoscNapisu(kategoria.jednostka) / 2 + 0.27
  const tekstLewego = kategoria.formatuj(wartosc(lewe, kategoria.id)!)
  const tekstPrawego = faza === 'pytanie' ? (przedzial ?? '?') : kategoria.formatuj(wartoscPrawego)
  const [przed, wyroznione, po] = kategoria.pytanie

  return (
    <div className="ekran-gry">
      {wynik && <div aria-hidden="true" className={`blysk ${wynik === 'dobrze' ? 'bg-[#22c55e]' : 'bg-[#ff1f1f]'}`} />}
      {seria && (
        <p role="status" aria-label={T.ekranGry.seria(gra.seria)} className="seria" style={{ animationDuration: `${Math.min(ileWyniku, 1100)}ms` }}>
          {T.ekranGry.x}{gra.seria}
        </p>
      )}
      {faza === 'zle' && gra.uratowany && !gra.rundy && (
        <p role="status" className="seria text-4xl!" style={{ animationDuration: `${Math.min(ileWyniku, 1100)}ms` }}>
          {naCzas ? `−${KARA / 1000} s` : T.ekranGry.drugaSzansa}
        </p>
      )}
      <main className={`gra ${wynik === 'zle' ? 'wstrzas' : ''} ${czyNagrywanie ? 'gra-nagrywanie' : ''}`} style={{ '--kategoria': kategoria.kolor } as CSSProperties}>
        <div className="gra-pasek">
          <div className="gra-punkty ramka-led tytul">
            <Obrotomierz postep={punkty / (zIlu ?? Math.max(rekord ?? 0, 10))} />
            <Wyswietlacz key={punkty} liczba={punkty} miejsca={zIlu ? 2 : 3} className="wyskok" />
            <p>
              <span className="gra-punkty-opis">{zIlu ? T.ekranGry.wyscigDnia : T.wspolne.pkt}</span>
              <small>{zIlu ? `para ${nrPary} z ${zIlu}` : `rekord ${Math.max(rekord ?? 0, punkty)}`}</small>
            </p>
          </div>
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
              <button type="button" onClick={onMenu} aria-label={T.ekranGry.menu} className="flex min-h-11 min-w-10 cursor-pointer items-center justify-center gap-2 text-lg text-przygaszony hover:text-tekst">
                <svg viewBox="0 0 10 9" aria-hidden="true" className="w-5" fill="currentColor" shapeRendering="crispEdges">
                  <path d="M0 0h10v2H0zM0 3.500h10v2H0zM0 7h10v2H0z" />
                </svg>
                <span className="joker-nazwa">{T.ekranGry.menu}</span>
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
          <Swiatla stan={faza === 'odliczanie' ? 'start' : (wynik ?? 'zgaszone')} krok={krokSwiatel} />
          <div>
            <h1 className="tytul">
              {prawe.marka} {prawe.model}
              {przed.startsWith(':') ? przed : ` ${przed} `}
              <em>{wyroznione}</em>
              {po === '?' ? po : ` ${po}`}
            </h1>
            <p>
              {T.ekranGry.niz} {lewe.marka} {lewe.model}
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
              ? pokaz(tekstPrawego, <Licznik cel={wartoscPrawego} kategoria={kategoria} szybko={naCzas} opoznienie={2 * krokSwiatel} onKoniec={koniecOdliczania} />)
              : pokaz(tekstPrawego, tekstPrawego, faza === 'pytanie' && przedzial ? 'wyskok origin-right' : '')}
            {/* Wynik dla czytników ekranu, bez odczytywania każdej cyfry odliczania. */}
            <p aria-live="polite" className="sr-only">
              {wynik && `${wynik === 'dobrze' ? T.ekranGry.dobrze : T.ekranGry.pudlo}: ${kategoria.formatuj(wartoscPrawego)} ${kategoria.jednostka}`}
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
              style={{ '--litery': szerokoscNapisu(kategoria[wybor].duzy.toUpperCase()) } as CSSProperties}
              className={`przycisk przycisk-${wybor} ${gra.wybor === wybor ? 'przycisk-wybrany' : ''}`}
            >
              <svg viewBox="0 0 11 11" aria-hidden="true" fill="currentColor" shapeRendering="crispEdges">
                <path d="M5 0h1v1h1v1h1v1h1v1h1v1h1v1H8v5H3V6H0V5h1V4h1V3h1V2h1V1h1z" />
              </svg>
              <span>
                <span className="tytul block">{kategoria[wybor].duzy}</span>
                <small>{kategoria[wybor].maly}</small>
              </span>
            </button>
          ))}
        </div>
      </main>
      <Maskotka mina={mina} className="gra-maskotka" />
    </div>
  )
}
