import { useCallback, useEffect, useEffectEvent, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { dzwiek, wibruj } from '../efekty/dzwiek'
import { PrzyciskDzwieku } from '../efekty/PrzyciskDzwieku'
import { wczytajZawczasu } from '../efekty/zdjecia'
import { malyRuch, zPrzejsciem } from '../efekty/ruch'
import { zanotujAuta, zanotujOdpowiedz } from '../gra/statystyki'
import type { Odpowiedz } from '../gra/typy'
import { czyPremia, czyTrafi, dalej, type Gra, koniecCzasu, odpowiedz, pomin, type Przejazd, ujawnij, uzyjPodpowiedzi, wartosc, zaWolno } from '../gra/zasady'
import { CZYTANIE, limitCzasu, startPary, zapiszStart } from '../gra/limit'
import { premieZ } from '../gra/dzien'
import { szerokoscNapisu } from '../gra/litery'
import { czyNagrywanie } from '../gra/nagrywanie'
import { Maskotka } from '../swiat/Maskotka'
import { IkonaKategorii } from './IkonaKategorii'
import { KartaAuta } from './KartaAuta'
import { Paliwo } from './Paliwo'
import { Pauza } from './Pauza'
import { PasekJokerow } from './PasekJokerow'
import { Licznik } from './Licznik'
import { Obrotomierz, Wyswietlacz } from './Wyswietlacz'
import { Swiatla, SwiatlaCzytania } from './Swiatla'
import { ZegarGry } from './ZegarGry'
import { T } from '../teksty'

const CO_ILE_SERIA = 5
export const CZAS_GRY = 60_000
export const KARA = 5_000

/** Czeka na zdjęcia obu aut, ale najwyżej cztery sekundy: wolny internet nie może zatrzymać gry. */
const zdjecieGotowe = () =>
  Promise.race([
    Promise.all([...document.querySelectorAll<HTMLImageElement>('.gra .kadr img')].map((img) => img.decode().catch(() => {}))),
    new Promise((ok) => setTimeout(ok, 4000)),
  ])

/** Czeka, aż gracz będzie patrzył na grę. */
const widoczna = () =>
  new Promise<void>((ok) => {
    const sprawdz = () => {
      if (document.hidden) return
      document.removeEventListener('visibilitychange', sprawdz)
      ok()
    }
    document.addEventListener('visibilitychange', sprawdz)
    sprawdz()
  })

type Props = {
  nowa: () => Gra
  rekord?: number // brak = wyścig dnia
  spokojny?: boolean // gra bez końca bez limitu na odpowiedź
  wyscig?: string // data wyścigu dnia: jego czas przetrwa odświeżenie strony
  zIlu?: number // gdy gra ma ustaloną liczbę par
  onPierwsza?: () => void // raz na grę, po pierwszej odpowiedzi
  onOdpowiedz?: (przebieg: Przejazd[]) => void // od razu po kliknięciu
  onKoniec: (gra: Gra) => void
  onMenu: () => void
}

export function EkranGry({ nowa, rekord, spokojny = false, wyscig, zIlu, onPierwsza, onOdpowiedz, onKoniec, onMenu }: Props) {
  const [gra, setGra] = useState(nowa)
  const [start] = useState(() => Date.now())
  const zaczeta = useRef(false)
  const odpowiedziana = useRef('') // id auta, przy którym już padła odpowiedź: dwa kliknięcia naraz liczą się raz
  const { lewe, prawe, kategoria, punkty, faza, naCzas } = gra
  const wynik =
    faza === 'dobrze' || gra.komplet || (faza === 'koniec' && gra.przebieg.at(-1)?.dobrze) ? 'dobrze' : faza === 'zle' || (faza === 'koniec' && !naCzas) ? 'zle' : undefined
  const wartoscPrawego = wartosc(prawe, kategoria.id)!

  useEffect(() => zanotujAuta([lewe.id, prawe.id]), [lewe.id, prawe.id])

  // W wyścigu dnia wiadomo, jakie auto będzie następne.
  const nastepne = gra.rundy?.[gra.przebieg.length + 1]?.prawe
  useEffect(() => {
    if (nastepne) wczytajZawczasu([nastepne])
  }, [nastepne])

  const seria = faza === 'dobrze' && gra.seria % CO_ILE_SERIA === 0

  // Na czas wszystko dzieje się szybciej, bo zegar nie staje.
  const ileWyniku = naCzas ? (faza === 'zle' ? 700 : 450) : faza === 'zle' ? (gra.rundy ? 1400 : 1900) : seria ? 1200 : 900

  const nowyRekord = !!rekord && punkty > rekord
  const mina = gra.zaWolno && faza !== 'pytanie' ? 'zaspal' : wynik === 'dobrze' ? (nowyRekord || gra.komplet ? 'szaleje' : 'cieszy') : wynik === 'zle' ? 'smuci' : 'czeka'

  // Co ile zapala się kolejne światło. Po trzecim (zielonym) rusza liczenie wartości.
  const krokSwiatel = malyRuch() || gra.zaWolno ? 0 : naCzas ? 90 : 260

  useEffect(() => {
    if (faza === 'dobrze') dzwiek.dobrze()
    if (faza === 'zle') {
      if (!gra.zaWolno) dzwiek.zle() // przy końcu czasu dźwięk był już wcześniej
      wibruj(200)
    }
  }, [faza, gra.zaWolno])

  // Limit czasu na parę. W nagrywaniu Shortsów go nie ma.
  const limit = czyNagrywanie ? null : limitCzasu(gra, spokojny)
  const zLimitem = limit !== null
  const [bieg, setBieg] = useState<{ para: string; od: number; stop: number | null } | null>(null)
  const biegPary = bieg?.para === prawe.id ? bieg : null
  const przejscie = useRef<Promise<void> | null>(null)
  const zmien = useCallback((zmiana: (gra: Gra) => Gra) => {
    przejscie.current = zPrzejsciem(() => setGra(zmiana))
  }, [])

  // Pauza jest tylko w grze bez końca. W wyścigu i na czas zegar biegnie dalej.
  const [pauza, setPauza] = useState(false)
  const zPauza = !gra.rundy && !naCzas && !czyNagrywanie
  const zatrzymaj = useEffectEvent(() => {
    if (!zPauza || !document.hidden || faza === 'koniec') return
    setPauza(true)
    if (faza === 'pytanie') setBieg((b) => b && { ...b, stop: b.stop ?? Date.now() })
  })
  useEffect(() => {
    document.addEventListener('visibilitychange', zatrzymaj)
    return () => document.removeEventListener('visibilitychange', zatrzymaj)
  }, [])
  const wznow = () => {
    setPauza(false)
    if (faza === 'pytanie') setBieg((b) => b && { ...b, od: b.od + Date.now() - (b.stop ?? Date.now()), stop: null })
  }

  // Gdy karta skończy wjeżdżać, a gracz ją widzi, ma najpierw chwilę na czytanie. `od` to koniec czytania, czyli start czasu.
  const rusz = useEffectEvent((para: string) => {
    const teraz = Date.now()
    const od = teraz + CZYTANIE
    if (wyscig) zapiszStart(wyscig, gra.przebieg.length, od)
    setBieg({ para, od, stop: pauza ? teraz : null })
  })
  const zapisanyStart = useEffectEvent(() => (wyscig ? startPary(wyscig, gra.przebieg.length) : null))
  useEffect(() => {
    if (!zLimitem) return
    const para = prawe.id
    let aktualne = true
    const czekaj = async () => {
      const od = zapisanyStart()
      if (od !== null) return setBieg({ para, od, stop: null })
      await przejscie.current
      await zdjecieGotowe()
      await widoczna()
      if (aktualne) rusz(para)
    }
    void czekaj()
    return () => {
      aktualne = false
    }
  }, [prawe.id, zLimitem])

  // Po odpowiedzi gracz ma chwilę, żeby zobaczyć wartość, potem gra idzie dalej.
  useEffect(() => {
    if (pauza || (faza !== 'dobrze' && faza !== 'zle')) return
    const zegar = setTimeout(() => zmien(dalej), ileWyniku)
    return () => clearTimeout(zegar)
  }, [faza, ileWyniku, pauza, zmien])

  const zakoncz = useEffectEvent(() => onKoniec(gra))
  useEffect(() => {
    if (faza === 'koniec') zakoncz()
  }, [faza])

  const koniecOdliczania = useCallback(() => setGra(ujawnij), [])
  const wybierz = (wybor: Odpowiedz) => {
    if (faza !== 'pytanie' || pauza || odpowiedziana.current === prawe.id) return
    const teraz = Date.now()
    // Odpowiedź w trakcie czytania liczy się jako natychmiastowa.
    const czas = limit === null ? null : biegPary ? Math.max(0, teraz - biegPary.od) : 0
    if (limit !== null && czas! >= limit) return koniecPary() // kliknięcie spóźnione o ułamek sekundy
    dzwiek.swiatla(krokSwiatel)
    zanotuj(wybor, czyTrafi(gra, wybor), czas)
    setBieg((b) => ({ para: prawe.id, od: b?.para === prawe.id ? b.od : teraz, stop: teraz }))
    setGra((g) => odpowiedz(g, wybor, czas))
  }
  const zanotuj = (wybor: Odpowiedz | null, dobrze: boolean, czas: number | null) => {
    odpowiedziana.current = prawe.id
    zanotujOdpowiedz(prawe.id, dobrze)
    if (!zaczeta.current) onPierwsza?.()
    zaczeta.current = true
    onOdpowiedz?.([...gra.przebieg, { wybor, dobrze, ...(czas !== null && { czas }) }])
  }
  const koniecPary = () => {
    if (faza !== 'pytanie' || limit === null || odpowiedziana.current === prawe.id) return
    dzwiek.zaWolno()
    zanotuj(null, false, limit)
    setBieg((b) => b && { ...b, stop: b.od + limit })
    setGra((g) => zaWolno(g, limit))
  }
  const joker = (uzyj: (gra: Gra) => Gra) => {
    dzwiek.klik()
    zmien(uzyj)
  }
  const premie = premieZ(gra.przebieg)
  const ostatni = gra.przebieg.at(-1)
  const premia = wynik === 'dobrze' && !!gra.rundy && !!ostatni && czyPremia(ostatni)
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
            <Wyswietlacz key={punkty} liczba={punkty + premie} miejsca={zIlu ? 2 : 3} className="wyskok" />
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

        <div className={`gra-pytanie ${zLimitem ? 'gra-limit' : ''}`}>
          {zLimitem && <Paliwo od={biegPary?.od ?? null} stop={biegPary?.stop ?? null} limit={limit} onKoniec={koniecPary} />}
          {zLimitem && faza === 'pytanie' ? (
            <SwiatlaCzytania od={biegPary?.od ?? null} stop={biegPary?.stop ?? null} />
          ) : (
            <Swiatla stan={gra.zaWolno ? 'zle' : faza === 'odliczanie' ? 'start' : (wynik ?? 'zgaszone')} krok={krokSwiatel} />
          )}
          <div className="gra-tresc">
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
          <KartaAuta key={prawe.id} auto={prawe} szybko={naCzas} ukryjRok={kategoria.id === 'rok'} stan={wynik} zaWolno={gra.zaWolno} premia={premia} szerokosc={szerokosc(tekstPrawego)}>
            {faza === 'odliczanie'
              ? pokaz(tekstPrawego, <Licznik cel={wartoscPrawego} kategoria={kategoria} szybko={naCzas} opoznienie={2 * krokSwiatel} onKoniec={koniecOdliczania} />)
              : pokaz(tekstPrawego, tekstPrawego, faza === 'pytanie' && przedzial ? 'wyskok origin-right' : '')}
            {/* Wynik dla czytników ekranu, bez odczytywania każdej cyfry odliczania. */}
            <p aria-live="polite" className="sr-only">
              {wynik && `${wynik === 'dobrze' ? T.ekranGry.dobrze : gra.zaWolno ? T.limit.zaWolno : T.ekranGry.pudlo}: ${kategoria.formatuj(wartoscPrawego)} ${kategoria.jednostka}`}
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
      {pauza && <Pauza onDalej={wznow} onMenu={onMenu} />}
    </div>
  )
}
