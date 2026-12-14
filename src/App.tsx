import { useCallback, useState } from 'react'
import { PACZKI } from './dane/paczki'
import { EkranGry } from './ekrany/EkranGry'
import { EkranKonca, type Wynik } from './ekrany/EkranKonca'
import { EkranStartu } from './ekrany/EkranStartu'
import type { Tryb } from './gra/kategorie'
import { czytajRekord, zapiszRekord } from './gra/rekord'
import { dostepneTryby } from './gra/tryby'
import type { Gra } from './gra/zasady'

type Ekran =
  | { typ: 'start' }
  | { typ: 'gra'; tryb: Tryb }
  | { typ: 'koniec'; wynik: Wynik }

const paczka = PACZKI[0]
const tryby = dostepneTryby(paczka.auta)

export default function App() {
  const [ekran, setEkran] = useState<Ekran>({ typ: 'start' })
  const menu = () => setEkran({ typ: 'start' })
  const graj = (tryb: Tryb) => setEkran({ typ: 'gra', tryb })

  const zakoncz = useCallback((tryb: Tryb, { punkty, komplet, lewe, prawe, kategoria }: Gra) => {
    const poprzedni = czytajRekord(tryb.id)
    const nowyRekord = punkty > poprzedni
    if (nowyRekord) zapiszRekord(tryb.id, punkty)
    const rekord = Math.max(punkty, poprzedni)
    setEkran({ typ: 'koniec', wynik: { tryb, punkty, rekord, nowyRekord, komplet, lewe, prawe, kategoria } })
  }, [])

  switch (ekran.typ) {
    case 'start':
      return <EkranStartu tryby={tryby} onWybor={graj} />
    case 'gra':
      return <EkranGry auta={paczka.auta} tryb={ekran.tryb} rekord={czytajRekord(ekran.tryb.id)} onKoniec={zakoncz} onMenu={menu} />
    case 'koniec':
      return <EkranKonca wynik={ekran.wynik} onJeszczeRaz={() => graj(ekran.wynik.tryb)} onMenu={menu} />
  }
}
