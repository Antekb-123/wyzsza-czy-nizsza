import { useCallback, useEffect, useEffectEvent, useState } from 'react'
import { PACZKI } from './dane/paczki'
import { dzwiek } from './efekty/dzwiek'
import { EkranDnia } from './ekrany/EkranDnia'
import { EkranGry } from './ekrany/EkranGry'
import { EkranKategorii } from './ekrany/EkranKategorii'
import { EkranKonca, type Wynik } from './ekrany/EkranKonca'
import { EkranStartu } from './ekrany/EkranStartu'
import { JakGrac } from './ekrany/JakGrac'
import { Profil } from './ekrany/Profil'
import { Toast } from './ekrany/Toast'
import { ZrodlaZdjec } from './ekrany/ZrodlaZdjec'
import { losujCiekawostke, type Fakt } from './gra/ciekawostki'
import { czySymulacja, dzisiaj } from './gra/czas'
import { czyKoniec, czytajWyscig, ILE_PAR, paryDnia, type Wyscig, zapisanePary, zapiszPrzebieg } from './gra/dzien'
import type { Tryb } from './gra/kategorie'
import { odblokujNowe, type Odznaka } from './gra/odznaki'
import { czytaj, usunPostepy, zapisz } from './gra/pamiec'
import { czytajRekord, zapiszRekord } from './gra/rekord'
import { zanotujGre } from './gra/statystyki'
import { czyNagrywanie } from './gra/nagrywanie'
import type { Paczka } from './gra/typy'
import { Tlo } from './swiat/Tlo'
import { graZRund, nowaGra, type Gra, type Przejazd, type Runda } from './gra/zasady'

type Ekran =
  | { typ: 'instrukcja' }
  | { typ: 'start' }
  | { typ: 'profil' }
  | { typ: 'zrodla' }
  | { typ: 'kategorie'; naCzas: boolean }
  | { typ: 'gra'; tryb: Tryb }
  | { typ: 'koniec'; wynik: Wynik }
  | { typ: 'graDnia'; data: string; pary: Runda[]; przebieg: Przejazd[] }
  | { typ: 'wynikDnia'; data: string; pary: (Runda | null)[]; przebieg: Przejazd[]; swiezo: boolean; fakt: Fakt | null }

export default function App() {
  const [ekran, setEkran] = useState<Ekran>(() => ({ typ: czytaj('zna-zasady') ? 'start' : 'instrukcja' }))
  const [paczka, setPaczka] = useState(() => PACZKI.find((p) => p.id === czytaj('paczka')) ?? PACZKI[0])
  const wybierzPaczke = (nowa: Paczka) => {
    dzwiek.klik()
    zapisz('paczka', nowa.id)
    setPaczka(nowa)
  }
  const [toasty, setToasty] = useState<Odznaka[]>([]) // pokazujemy po jednym
  const sprawdzOdznaki = useCallback(() => {
    const nowe = odblokujNowe()
    if (nowe.length > 0) setToasty((t) => [...t, ...nowe])
  }, [])

  const idz = (nowy: Ekran) => {
    dzwiek.klik()
    setEkran(nowy)
  }
  const menu = () => {
    sprawdzOdznaki() // np. ostatnie brakujące auto w przerwanej grze
    idz({ typ: 'start' })
  }
  // W trybie nagrywania nie ma przycisku Menu, więc z gry wychodzi się klawiszem Esc.
  const klawisz = useEffectEvent((e: KeyboardEvent) => {
    if (czyNagrywanie && e.key === 'Escape') menu()
  })
  useEffect(() => {
    window.addEventListener('keydown', klawisz)
    return () => window.removeEventListener('keydown', klawisz)
  }, [])
  const poInstrukcji = () => {
    zapisz('zna-zasady', '1')
    menu()
  }

  const pokazWynik = (wyscig: Wyscig) => {
    const pary = zapisanePary(wyscig)
    const fakt = losujCiekawostke(pary.flatMap((r) => (r ? [r.lewe, r.prawe] : [])))
    idz({ typ: 'wynikDnia', data: wyscig.data, pary, przebieg: wyscig.przebieg, swiezo: false, fakt })
    window.scrollTo(0, 0)
  }
  const otworzDzien = () => {
    const data = dzisiaj()
    const wyscig = czytajWyscig(data)
    if (wyscig && czyKoniec(wyscig)) pokazWynik(wyscig)
    else idz({ typ: 'graDnia', data, pary: paryDnia(data), przebieg: wyscig?.przebieg ?? [] })
  }

  const zakoncz = useCallback((tryb: Tryb, gra: Gra) => {
    const { punkty, komplet, pomylki, lewe, prawe, kategoria, widziane } = gra
    const poprzedni = czytajRekord(tryb.id)
    const nowyRekord = punkty > poprzedni
    if (nowyRekord) {
      zapiszRekord(tryb.id, punkty)
      dzwiek.rekord()
    }
    zanotujGre(gra)
    sprawdzOdznaki()
    const rekord = Math.max(punkty, poprzedni)
    const para = { lewe, prawe, kategoria }
    const fakt = losujCiekawostke(widziane)
    setEkran({ typ: 'koniec', wynik: { tryb, punkty, rekord, nowyRekord, komplet, pomylki, para, fakt } })
  }, [sprawdzOdznaki])

  const tresc = () => {
    switch (ekran.typ) {
      case 'instrukcja':
        return <JakGrac onDalej={poInstrukcji} />
      case 'start':
        return (
          <EkranStartu
            onDzien={otworzDzien}
            onBezKonca={() => idz({ typ: 'kategorie', naCzas: false })}
            onNaCzas={() => idz({ typ: 'kategorie', naCzas: true })}
            onProfil={() => {
              sprawdzOdznaki()
              idz({ typ: 'profil' })
            }}
            onZrodla={() => {
              idz({ typ: 'zrodla' })
              window.scrollTo(0, 0)
            }}
          />
        )
      case 'zrodla':
        return <ZrodlaZdjec onMenu={menu} />
      case 'profil':
        return (
          <Profil
            onReset={() => {
              usunPostepy()
              setToasty([])
              idz({ typ: 'profil' })
            }}
            onMenu={menu}
          />
        )
      case 'kategorie':
        return (
          <EkranKategorii
            naCzas={ekran.naCzas}
            paczka={paczka}
            onPaczka={wybierzPaczke}
            onWybor={(tryb) => idz({ typ: 'gra', tryb })}
            onMenu={menu}
          />
        )
      case 'gra': {
        const { tryb } = ekran
        const rekord = czytajRekord(tryb.id)
        return (
          <EkranGry
            nowa={() => nowaGra(tryb.auta, tryb.kategorie, tryb.naCzas)}
            rekord={rekord}
            onKoniec={(gra) => zakoncz(tryb, gra)}
            onMenu={menu}
          />
        )
      }
      case 'koniec': {
        const { wynik } = ekran
        return (
          <EkranKonca
            wynik={wynik}
            onJeszczeRaz={() => idz({ typ: 'gra', tryb: wynik.tryb })}
            onKategorie={() => idz({ typ: 'kategorie', naCzas: !!wynik.tryb.naCzas })}
            onMenu={menu}
          />
        )
      }
      case 'graDnia': {
        // Data jest zapamiętana na starcie, więc północ w trakcie gry niczego nie psuje.
        const { data, pary, przebieg } = ekran
        return (
          <EkranGry
            nowa={() => graZRund(pary, przebieg)}
            zIlu={ILE_PAR}
            onOdpowiedz={(nowy) => zapiszPrzebieg(data, pary, nowy)}
            onKoniec={(gra) => {
              if (gra.komplet) dzwiek.rekord()
              sprawdzOdznaki() // grę policzyło już zapiszPrzebieg
              setEkran({ typ: 'wynikDnia', data, pary, przebieg: gra.przebieg, swiezo: true, fakt: losujCiekawostke(gra.widziane) })
              window.scrollTo(0, 0)
            }}
            onMenu={menu}
          />
        )
      }
      case 'wynikDnia':
        return <EkranDnia {...ekran} onNowe={otworzDzien} onMenu={menu} />
    }
  }

  // W trakcie gry powiadomienia czekają, bo zasłoniłyby przyciski odpowiedzi.
  const wGrze = ekran.typ === 'gra' || ekran.typ === 'graDnia'

  return (
    <div className={czyNagrywanie ? 'ramka-nagrywania' : 'contents'}>
      <Tlo gra={wGrze} />
      {tresc()}
      <div role="status">
        {toasty[0] && !wGrze && <Toast key={toasty[0].id} odznaka={toasty[0]} onKoniec={() => setToasty((t) => t.slice(1))} />}
      </div>
      {czySymulacja && (
        <p className="pointer-events-none fixed top-0 left-1/2 z-30 -translate-x-1/2 rounded-b-lg bg-akcent px-2 text-sm font-bold text-tlo">
          TEST: {dzisiaj()}
        </p>
      )}
    </div>
  )
}
