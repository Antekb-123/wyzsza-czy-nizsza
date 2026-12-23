import type { ReactNode } from 'react'

/** Góra ekranów z menu: powrót i duży tytuł. */
export function Naglowek({ tytul, powrot = 'Menu', onPowrot, children }: { tytul: ReactNode; powrot?: string; onPowrot: () => void; children?: ReactNode }) {
  return (
    <header>
      <button type="button" onClick={onPowrot} className="-ml-3 min-h-11 cursor-pointer px-3 text-xl font-semibold text-przygaszony hover:text-tekst">
        ‹ {powrot}
      </button>
      <h1 className="mt-1 text-5xl leading-none sm:text-6xl tytul">{tytul}</h1>
      {children}
    </header>
  )
}
