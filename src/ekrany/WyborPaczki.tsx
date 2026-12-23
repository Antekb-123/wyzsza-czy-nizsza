import { PACZKI } from '../dane/paczki'
import type { Paczka } from '../gra/typy'
import { T } from '../teksty'

type Props = { wybrana: Paczka; onWybor: (paczka: Paczka) => void }

export function WyborPaczki({ wybrana, onWybor }: Props) {
  return (
    <div role="group" aria-label={T.wyborPaczki.paczkaAut} className="flex flex-wrap gap-2">
      {PACZKI.map((p) => (
        <button
          key={p.id}
          type="button"
          aria-pressed={p.id === wybrana.id}
          onClick={() => onWybor(p)}
          className={`min-h-11 cursor-pointer px-3 text-lg leading-none font-bold outline-2 -outline-offset-2 ${
            p.id === wybrana.id ? 'bg-tekst text-tlo outline-tekst' : 'text-przygaszony outline-powierzchnia hover:text-tekst'
          }`}
        >
          {p.nazwa} <span className="font-semibold tabular-nums opacity-70">{p.auta.length}</span>
        </button>
      ))}
    </div>
  )
}
