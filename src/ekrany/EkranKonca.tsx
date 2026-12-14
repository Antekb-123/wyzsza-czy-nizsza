import type { Tryb } from '../gra/kategorie'

type Props = {
  tryb: Tryb
  punkty: number
  rekord: number
  nowyRekord: boolean
  komplet: boolean
  onJeszczeRaz: () => void
  onMenu: () => void
}

export function EkranKonca({ tryb, punkty, rekord, nowyRekord, komplet, onJeszczeRaz, onMenu }: Props) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-between gap-8 p-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:justify-center">
      <div>
        <h1 className="text-4xl font-extrabold">{komplet ? 'Komplet! Znasz wszystkie auta' : 'Koniec gry'}</h1>
        <p className="text-2xl text-przygaszony">{tryb.nazwa}</p>
        <p className="mt-6 text-9xl leading-none font-extrabold tabular-nums">{punkty}</p>
        <p className={`mt-2 text-2xl ${nowyRekord ? 'text-akcent' : ''}`}>
          {nowyRekord ? 'To Twój nowy rekord!' : `pkt. Twój rekord: ${rekord}`}
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <button type="button" onClick={onJeszczeRaz} className="przycisk min-h-20 text-3xl font-extrabold">
          Zagraj jeszcze raz
        </button>
        <button type="button" onClick={onMenu} className="przycisk przycisk-ciemny min-h-14 text-2xl font-bold">
          Zmień kategorię
        </button>
      </div>
    </main>
  )
}
