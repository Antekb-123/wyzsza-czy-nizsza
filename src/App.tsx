import { useCallback, useEffect, useEffectEvent, useState } from 'react'
import { AUTA, PACZKI } from './dane/paczki'
import { dzwiek } from './efekty/dzwiek'
import { Archiwum } from './ekrany/Archiwum'
import { type Dokument, EkranDokumentu } from './ekrany/Dokumenty'
import { EkranDnia } from './ekrany/EkranDnia'
import { EkranGry } from './ekrany/EkranGry'
import { EkranKategorii } from './ekrany/EkranKategorii'
import { EkranKonca, type Wynik } from './ekrany/EkranKonca'
import { EkranOferty } from './ekrany/EkranOferty'
import { EkranPaczek } from './ekrany/EkranPaczek'
import { EkranPodziekowania } from './ekrany/EkranPodziekowania'
import { EkranStartu } from './ekrany/EkranStartu'
import { Garaz } from './ekrany/Garaz'
import { JakGrac } from './ekrany/JakGrac'
import { OknoCookies } from './ekrany/OknoCookies'
import { Pomoc } from './ekrany/Pomoc'
import { Profil } from './ekrany/Profil'
import { Reklamy } from './ekrany/Reklamy'
import { Toast } from './ekrany/Toast'
import { ZrodlaZdjec } from './ekrany/ZrodlaZdjec'
import { losujCiekawostke, type Fakt } from './gra/ciekawostki'
import { czySymulacja, dzisiaj } from './gra/czas'
import { czyKoniec, czytajWyscig, ILE_PAR, paryDnia, punktyZ, type Wyscig, zapisanePary, zapiszPrzebieg } from './gra/dzien'
import type { Tryb } from './gra/kategorie'
import { odblokujNowe, type Odznaka } from './gra/odznaki'
import { czytaj, usunPostepy, zapisz } from './gra/pamiec'
import { czytajRekord, zapiszRekord } from './gra/rekord'
import { zdarzenie } from './gra/pomiar'
import { czySpokojny } from './gra/limit'
import { dostepneTryby, spokojny } from './gra/tryby'
import { czyDarmowa, czyTest, ileGierZostalo, zuzyjGre } from './gra/sprzedaz'
import { czyReklamy, czytajZgode } from './gra/reklamy'
import { zanotujGre } from './gra/statystyki'
import { czyNagrywanie } from './gra/nagrywanie'
import type { Auto, Paczka } from './gra/typy'
import { Tlo } from './swiat/Tlo'
import { graZRund, nowaGra, wartosc, type Gra, type Przejazd, type Runda } from './gra/zasady'
import { T } from './teksty'

type Ekran =
  | { typ: 'instrukcja' }
  | { typ: 'pomoc' }
  | { typ: 'start' }
  | { typ: 'profil' }
  | { typ: 'zrodla' }
  | { typ: 'garaz' }
  | { typ: 'archiwum'; miesiac: string }
  | { typ: 'paczki'; naCzas: boolean }
  | { typ: 'kategorie'; naCzas: boolean }
  | { typ: 'gra'; tryb: Tryb; pierwsze?: Auto }
  | { typ: 'koniec'; wynik: Wynik }
  | { typ: 'oferta'; skad: Ekran }
  | { typ: 'podziekowanie'; zakup: boolean }
  | { typ: 'dokument'; ktory: Dokument; skad: Ekran }
  | { typ: 'graDnia'; data: string; pary: Runda[]; przebieg: Przejazd[]; archiwum: boolean }
  | { typ: 'wynikDnia'; data: string; pary: (Runda | null)[]; przebieg: Przejazd[]; archiwum: boolean; swiezo: boolean; fakt: Fakt | null }

// Tu nigdy nie ma reklam: w grze łatwo je kliknąć przez przypadek, a obok zakupu i dokumentów tylko by przeszkadzały.
const BEZ_REKLAM: Ekran['typ'][] = ['gra', 'graDnia', 'instrukcja', 'oferta', 'podziekowanie', 'dokument']

/** Napis na przycisku powrotu. */
const nazwaPowrotu = ({ typ }: Ekran) => (({ profil: T.app.profil, oferta: T.app.bezLimitu, archiwum: T.app.archiwum, paczki: T.app.paczki, start: T.app.menu, instrukcja: T.app.gra }) as Partial<Record<Ekran['typ'], string>>)[typ] ?? T.app.wroc

// „Zagraj z tym autem” na podstronie auta otwiera grę z ?auto=lexus-lfa. Adres od razu czyścimy, żeby odświeżenie nie zaczynało od nowa.
const zAdresu = new URL(window.location.href)
const autoZAdresu = AUTA.find((a) => a.id === zAdresu.searchParams.get('auto'))
if (autoZAdresu) {
  zdarzenie('z_podstrony', { auto: autoZAdresu.id })
  zAdresu.searchParams.delete('auto')
  window.history.replaceState(null, '', zAdresu)
}

/** Gra bez końca, w której znaną wartość ma na początku podane auto. */
function graZAutem(pierwsze: Auto): Ekran {
  const tryb = dostepneTryby(PACZKI[0]).find((t) => t.id !== 'mix' && wartosc(pierwsze, t.kategorie[0].id) !== null)
  return tryb && ileGierZostalo() > 0 ? { typ: 'gra', tryb: czySpokojny() ? spokojny(tryb) : tryb, pierwsze } : { typ: 'start' }
}

function pierwszyEkran(): Ekran {
  if (autoZAdresu && czytaj('zna-zasady')) return graZAutem(autoZAdresu)
  const start: Ekran = { typ: czytaj('zna-zasady') ? 'start' : 'instrukcja' }
  // Bezpośredni adres dokumentu, np. do wpisania u operatora płatności: ?strona=regulamin
  const strona = new URLSearchParams(window.location.search).get('strona')
  return strona === 'regulamin' || strona === 'prywatnosc' ? { typ: 'dokument', ktory: strona, skad: start } : start
}

export default function App() {
  const [ekran, setEkran] = useState(pierwszyEkran)
  const [paczka, setPaczka] = useState(() => PACZKI.find((p) => p.id === czytaj('paczka')) ?? PACZKI[0])
  const [cookies, setCookies] = useState(false) // okno zgody otwarte przez gracza
  const [toasty, setToasty] = useState<Odznaka[]>([]) // pokazujemy po jednym
  const sprawdzOdznaki = useCallback(() => {
    const nowe = odblokujNowe()
    if (nowe.length > 0) setToasty((t) => [...t, ...nowe])
  }, [])

  const idz = (nowy: Ekran) => {
    dzwiek.klik()
    setEkran(nowy)
  }
  const idzNaGore = (nowy: Ekran) => {
    idz(nowy)
    window.scrollTo(0, 0)
  }
  const wybierzPaczke = (nowa: Paczka, naCzas: boolean) => {
    zapisz('paczka', nowa.id)
    setPaczka(nowa)
    idzNaGore({ typ: 'kategorie', naCzas })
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
    if (autoZAdresu) idz(graZAutem(autoZAdresu))
    else menu()
  }

  const pokazWynik = (wyscig: Wyscig) => {
    const pary = zapisanePary(wyscig)
    const fakt = losujCiekawostke(pary.flatMap((r) => (r ? [r.lewe, r.prawe] : [])))
    idzNaGore({ typ: 'wynikDnia', data: wyscig.data, pary, przebieg: wyscig.przebieg, archiwum: !!wyscig.archiwum, swiezo: false, fakt })
  }
  const oferta = () => idzNaGore({ typ: 'oferta', skad: ekran })
  const dokument = (ktory: Dokument) => idzNaGore({ typ: 'dokument', ktory, skad: ekran })
  const otworzDzien = (data = dzisiaj()) => {
    const wyscig = czytajWyscig(data)
    if (!wyscig && data !== dzisiaj() && czyDarmowa()) return oferta()
    if (wyscig && czyKoniec(wyscig)) pokazWynik(wyscig)
    else idz({ typ: 'graDnia', data, pary: paryDnia(data), przebieg: wyscig?.przebieg ?? [], archiwum: data !== dzisiaj() })
  }

  const archiwum = (data = dzisiaj()) => idzNaGore({ typ: 'archiwum', miesiac: data.slice(0, 7) })

  const zakoncz = useCallback((tryb: Tryb, gra: Gra) => {
    const { punkty, komplet, pomylki, zaWolno, lewe, prawe, kategoria, widziane } = gra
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
    setEkran({ typ: 'koniec', wynik: { tryb, punkty, rekord, nowyRekord, komplet, pomylki, zaWolno, para, fakt } })
  }, [sprawdzOdznaki])

  const tresc = () => {
    switch (ekran.typ) {
      case 'instrukcja':
        return <JakGrac onDalej={poInstrukcji} />
      case 'start':
        return (
          <EkranStartu
            onDzien={() => otworzDzien()}
            onBezKonca={() => idzNaGore({ typ: 'paczki', naCzas: false })}
            onNaCzas={() => idzNaGore({ typ: 'paczki', naCzas: true })}
            onProfil={() => {
              sprawdzOdznaki()
              idz({ typ: 'profil' })
            }}
            onGaraz={() => {
              sprawdzOdznaki()
              idzNaGore({ typ: 'garaz' })
            }}
            onArchiwum={() => archiwum()}
            onPomoc={() => idzNaGore({ typ: 'pomoc' })}
          />
        )
      case 'pomoc':
        return <Pomoc onMenu={menu} />
      case 'garaz':
        return <Garaz onMenu={menu} />
      case 'archiwum':
        return (
          <Archiwum
            dzis={dzisiaj()}
            miesiac={ekran.miesiac}
            onMiesiac={(miesiac) => idz({ typ: 'archiwum', miesiac })}
            onDzien={otworzDzien}
            onOferta={oferta}
            onMenu={menu}
          />
        )
      case 'paczki':
        return <EkranPaczek naCzas={ekran.naCzas} onPaczka={(p) => wybierzPaczke(p, ekran.naCzas)} onOferta={oferta} onMenu={menu} />
      case 'zrodla':
        return <ZrodlaZdjec onMenu={menu} />
      case 'profil':
        return (
          <Profil
            onOferta={oferta}
            onDokument={dokument}
            onCookies={() => setCookies(true)}
            onZmiana={() => setEkran({ typ: 'profil' })}
            onZrodla={() => idzNaGore({ typ: 'zrodla' })}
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
            onWybor={(tryb) => idz({ typ: 'gra', tryb })}
            onPaczki={() => idzNaGore({ typ: 'paczki', naCzas: ekran.naCzas })}
            onOferta={oferta}
          />
        )
      case 'gra': {
        const { tryb, pierwsze } = ekran
        const rekord = czytajRekord(tryb.id)
        return (
          <EkranGry
            nowa={() => nowaGra(tryb.auta, tryb.kategorie, tryb.naCzas, pierwsze)}
            rekord={rekord}
            spokojny={tryb.spokojny}
            onPierwsza={() => {
              zuzyjGre()
              zdarzenie('gra_start', { tryb: tryb.naCzas ? 'na czas' : 'bez końca' })
            }}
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
            onOferta={oferta}
            onJeszczeRaz={() => idz({ typ: 'gra', tryb: wynik.tryb })}
            onKategorie={() => idz({ typ: 'kategorie', naCzas: !!wynik.tryb.naCzas })}
            onMenu={menu}
          />
        )
      }
      case 'oferta': {
        const { skad } = ekran
        return (
          <EkranOferty
            powrot={nazwaPowrotu(skad)}
            onPowrot={() => idzNaGore(skad)}
            onOdblokowane={(zakup) => {
              dzwiek.rekord()
              setEkran({ typ: 'podziekowanie', zakup })
              window.scrollTo(0, 0)
            }}
            onDokument={dokument}
            onZmiana={() => (czyTest() ? setEkran({ typ: 'oferta', skad }) : menu())}
          />
        )
      }
      case 'podziekowanie':
        return <EkranPodziekowania zakup={ekran.zakup} onGraj={() => idzNaGore({ typ: 'paczki', naCzas: false })} onMenu={menu} />
      case 'dokument':
        return <EkranDokumentu ktory={ekran.ktory} powrot={nazwaPowrotu(ekran.skad)} onPowrot={() => idzNaGore(ekran.skad)} />
      case 'graDnia': {
        // Data jest zapamiętana na starcie, więc północ w trakcie gry niczego nie psuje.
        const { data, pary, przebieg, archiwum: odrabiany } = ekran
        return (
          <EkranGry
            nowa={() => graZRund(pary, przebieg)}
            zIlu={ILE_PAR}
            wyscig={data}
            onOdpowiedz={(nowy) => {
              zapiszPrzebieg(data, pary, nowy, odrabiany)
              if (nowy.length === 1 && !odrabiany) zdarzenie('wyscig_start')
            }}
            onKoniec={(gra) => {
              if (gra.komplet) dzwiek.rekord()
              if (!odrabiany) zdarzenie('wyscig_koniec', { punkty: punktyZ(gra.przebieg) })
              sprawdzOdznaki() // grę policzyło już zapiszPrzebieg
              setEkran({ typ: 'wynikDnia', data, pary, przebieg: gra.przebieg, archiwum: odrabiany, swiezo: true, fakt: losujCiekawostke(gra.widziane) })
              window.scrollTo(0, 0)
            }}
            onMenu={menu}
          />
        )
      }
      case 'wynikDnia':
        return <EkranDnia {...ekran} onNowe={() => otworzDzien()} onArchiwum={() => archiwum(ekran.data)} onMenu={menu} />
    }
  }

  // W trakcie gry powiadomienia czekają, bo zasłoniłyby przyciski odpowiedzi.
  const wGrze = ekran.typ === 'gra' || ekran.typ === 'graDnia'
  const reklamy = !czyNagrywanie && !BEZ_REKLAM.includes(ekran.typ) && czyReklamy()
  const zgoda = czytajZgode()

  return (
    <div className={czyNagrywanie ? 'ramka-nagrywania' : `contents ${reklamy ? 'z-reklamami' : ''}`}>
      <Tlo gra={wGrze} />
      {tresc()}
      {reklamy && <Reklamy zgoda={zgoda} />}
      {reklamy && (zgoda === null || cookies) && (
        <OknoCookies
          onDecyzja={() => {
            setCookies(false)
            setEkran({ ...ekran }) // odczytuje nową decyzję
          }}
          onPrywatnosc={() => dokument('prywatnosc')}
        />
      )}
      <div role="status">
        {toasty[0] && !wGrze && <Toast key={toasty[0].id} odznaka={toasty[0]} onKoniec={() => setToasty((t) => t.slice(1))} />}
      </div>
      {(czySymulacja || (czyTest() && !czyNagrywanie)) && (
        <p className="pointer-events-none fixed top-0 left-1/2 z-30 -translate-x-1/2 rounded-b-lg bg-akcent px-2 text-sm font-bold whitespace-nowrap text-tlo">
          TEST{czyTest() && ' sprzedaży'}
          {czySymulacja && `: ${dzisiaj()}`}
        </p>
      )}
    </div>
  )
}
