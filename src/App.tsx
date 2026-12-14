import { useCallback, useState } from 'react'
import { PACZKI } from './dane/paczki'
import { EkranGry } from './ekrany/EkranGry'
import { KATEGORIE } from './gra/kategorie'
import { czytajRekord, zapiszRekord } from './gra/rekord'

type Ekran = { typ: 'start' } | { typ: 'gra' } | { typ: 'koniec'; punkty: number; nowyRekord: boolean; komplet: boolean }

const paczka = PACZKI[0]
const kategoria = KATEGORIE[0]

export default function App() {
  const [ekran, setEkran] = useState<Ekran>({ typ: 'start' })
  const [rekord, setRekord] = useState(() => czytajRekord(kategoria.id))

  const zakoncz = useCallback(
    (punkty: number, komplet: boolean) => {
      const nowyRekord = punkty > rekord
      if (nowyRekord) {
        zapiszRekord(kategoria.id, punkty)
        setRekord(punkty)
      }
      setEkran({ typ: 'koniec', punkty, nowyRekord, komplet })
    },
    [rekord],
  )

  if (ekran.typ === 'gra') {
    return <EkranGry auta={paczka.auta} kategoria={kategoria} rekord={rekord} onKoniec={zakoncz} />
  }

  const start = ekran.typ === 'start'
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-between gap-8 p-5 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:justify-center">
      {start ? (
        <div>
          <h1 className="text-7xl leading-none font-extrabold">
            Wyższa <br />
            czy niższa
          </h1>
          <p className="mt-5 text-2xl leading-snug">
            Widzisz moc jednego auta. Zgadnij, czy drugie ma więcej koni, czy mniej. Jedna pomyłka kończy grę.
          </p>
        </div>
      ) : (
        <div>
          <h1 className="text-4xl font-extrabold">{ekran.komplet ? 'Komplet! Znasz wszystkie auta' : 'Koniec gry'}</h1>
          <p className="mt-6 text-9xl leading-none font-extrabold tabular-nums">{ekran.punkty}</p>
          <p className="mt-2 text-2xl">{ekran.nowyRekord ? 'To Twój nowy rekord!' : 'Twój wynik w punktach'}</p>
        </div>
      )}
      <div className="flex flex-col gap-4">
        <p className="text-xl font-semibold text-przygaszony">
          Kategoria: {kategoria.nazwa}. Rekord: {rekord}
        </p>
        <button type="button" onClick={() => setEkran({ typ: 'gra' })} className="przycisk min-h-20 text-3xl font-extrabold">
          {start ? 'Graj' : 'Zagraj jeszcze raz'}
        </button>
      </div>
    </main>
  )
}
