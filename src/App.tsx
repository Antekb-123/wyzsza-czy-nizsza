import { useCallback, useState } from 'react'
import { PACZKI } from './dane/paczki'
import { EkranGry } from './ekrany/EkranGry'
import { EkranKonca } from './ekrany/EkranKonca'
import { EkranStartu } from './ekrany/EkranStartu'
import type { Tryb } from './gra/kategorie'
import { czytajRekord, zapiszRekord } from './gra/rekord'
import { dostepneTryby } from './gra/tryby'

type Ekran =
  | { typ: 'start' }
  | { typ: 'gra'; tryb: Tryb }
  | { typ: 'koniec'; tryb: Tryb; punkty: number; rekord: number; nowyRekord: boolean; komplet: boolean }

const paczka = PACZKI[0]
const tryby = dostepneTryby(paczka.auta)

export default function App() {
  const [ekran, setEkran] = useState<Ekran>({ typ: 'start' })
  const menu = () => setEkran({ typ: 'start' })
  const graj = (tryb: Tryb) => setEkran({ typ: 'gra', tryb })

  const zakoncz = useCallback((tryb: Tryb, punkty: number, komplet: boolean) => {
    const poprzedni = czytajRekord(tryb.id)
    const nowyRekord = punkty > poprzedni
    if (nowyRekord) zapiszRekord(tryb.id, punkty)
    setEkran({ typ: 'koniec', tryb, punkty, rekord: Math.max(punkty, poprzedni), nowyRekord, komplet })
  }, [])

  switch (ekran.typ) {
    case 'start':
      return <EkranStartu tryby={tryby} onWybor={graj} />
    case 'gra':
      return <EkranGry auta={paczka.auta} tryb={ekran.tryb} rekord={czytajRekord(ekran.tryb.id)} onKoniec={zakoncz} onMenu={menu} />
    case 'koniec':
      return <EkranKonca {...ekran} onJeszczeRaz={() => graj(ekran.tryb)} onMenu={menu} />
  }
}
