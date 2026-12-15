import { PrzyciskDzwieku } from '../efekty/PrzyciskDzwieku'
import { dzienPolski } from '../gra/czas'
import { czytajProbe, czytajSerie, ILE_PAR } from '../gra/dzien'
import { ileDni } from '../gra/udostepnij'
import { Odliczanie } from './Odliczanie'
import { useZegar } from './useZegar'

type Props = { onDzien: () => void; onBezKonca: () => void; onNaCzas: () => void; onProfil: () => void; onZrodla: () => void }

export function EkranStartu({ onDzien, onBezKonca, onNaCzas, onProfil, onZrodla }: Props) {
  const chwila = useZegar() // dzięki temu po północy przycisk sam się odblokuje
  const dzis = dzienPolski(chwila)
  const proba = czytajProbe(dzis)
  const seria = czytajSerie(dzis)

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-between gap-8 p-5 pt-[max(2rem,env(safe-area-inset-top))] malutki:gap-4 malutki:pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:justify-center">
      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 flex">
        <button
          type="button"
          onClick={onProfil}
          aria-label="Profil"
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-przygaszony hover:text-tekst"
        >
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="8" r="4" fill="currentColor" />
            <path d="M4 20c1-4 4-6 8-6s7 2 8 6" />
          </svg>
        </button>
        <PrzyciskDzwieku />
      </div>
      <div>
        <h1 className="text-7xl leading-none tytul niski:text-6xl">
          Wyższa <br />
          czy niższa
        </h1>
        <p className="mt-4 text-2xl leading-snug niski:text-xl malutki:mt-2">Dwa auta, jedno pytanie. Które ma więcej?</p>
        {seria > 0 && <p className="mt-4 text-2xl tytul text-akcent">🔥 Seria: {ileDni(seria)}</p>}
      </div>

      <div className="flex flex-col gap-4 malutki:gap-3">
        <button
          type="button"
          onClick={onDzien}
          className={`przycisk min-h-32 flex-col gap-1 px-5 niski:min-h-24 ${proba?.koniec ? 'przycisk-ciemny' : ''}`}
        >
          <span className="text-4xl leading-none tytul">Wyzwanie dnia</span>
          {proba?.koniec ? (
            <>
              <span className="text-xl font-bold text-dobrze">
                ✓ Zagrane dziś: {proba.punkty}/{ILE_PAR}
              </span>
              <span className="text-lg font-semibold text-przygaszony">
                następne za <Odliczanie chwila={chwila} />
              </span>
            </>
          ) : (
            <span className="text-xl font-semibold">
              {proba ? `Dokończ od pary ${proba.punkty + 1} z ${ILE_PAR}` : `${ILE_PAR} par, jedna próba dziennie`}
            </span>
          )}
        </button>
        <button type="button" onClick={onBezKonca} className={`przycisk min-h-32 flex-col gap-1 px-5 niski:min-h-24 ${proba?.koniec ? '' : 'przycisk-ciemny'}`}>
          <span className="text-4xl leading-none tytul">Gra bez końca</span>
          <span className="text-xl font-semibold">Wybierz kategorię i bij rekord</span>
        </button>
        <button type="button" onClick={onNaCzas} className="przycisk przycisk-ciemny min-h-20 flex-col px-5 niski:min-h-16">
          <span className="text-3xl leading-none tytul">Na czas</span>
          <span className="text-lg font-semibold">60 sekund, ile zdążysz?</span>
        </button>
        <button type="button" onClick={onZrodla} className="-my-2 min-h-11 cursor-pointer self-center rounded-xl px-4 text-base text-przygaszony hover:text-tekst">
          Źródła zdjęć
        </button>
      </div>
    </main>
  )
}
