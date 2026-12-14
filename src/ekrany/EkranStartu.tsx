import { PrzyciskDzwieku } from '../efekty/PrzyciskDzwieku'
import type { Tryb } from '../gra/kategorie'
import { czytajRekord } from '../gra/rekord'

type Props = { tryby: Tryb[]; onWybor: (tryb: Tryb) => void }

export function EkranStartu({ tryby, onWybor }: Props) {
  return (
    <main className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-between gap-6 p-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:justify-center">
      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3">
        <PrzyciskDzwieku />
      </div>
      <div>
        <h1 className="text-7xl leading-none font-extrabold niski:text-6xl">
          Wyższa <br />
          czy niższa
        </h1>
        <p className="mt-4 text-2xl leading-snug niski:text-xl">
          Dwa auta, jedno pytanie. Pierwsza pomyłka kończy grę. Wybierz kategorię:
        </p>
      </div>
      <div className="flex flex-col gap-2.5">
        {tryby.map((tryb) => (
          <button
            key={tryb.id}
            type="button"
            onClick={() => onWybor(tryb)}
            className={`przycisk min-h-16 justify-between gap-4 px-5 text-left ${tryb.id === 'mix' ? '' : 'przycisk-ciemny'}`}
          >
            <span>
              <span className="block text-2xl leading-tight font-extrabold">{tryb.nazwa}</span>
              <span className="block text-lg leading-tight font-semibold opacity-80">{tryb.opis}</span>
            </span>
            <span className="shrink-0 text-right text-lg leading-tight font-semibold">
              rekord <span className="block text-2xl font-extrabold tabular-nums">{czytajRekord(tryb.id)}</span>
            </span>
          </button>
        ))}
      </div>
    </main>
  )
}
