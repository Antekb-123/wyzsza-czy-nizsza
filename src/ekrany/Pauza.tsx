import { useEffect, useRef } from 'react'
import { T } from '../teksty'

/** Zasłania całą grę, żeby pauza nie dawała czasu do namysłu. */
export function Pauza({ onDalej, onMenu }: { onDalej: () => void; onMenu: () => void }) {
  const okno = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!okno.current?.open) okno.current?.showModal()
  }, [])
  return (
    <dialog
      ref={okno}
      aria-labelledby="pauza-tytul"
      onCancel={(e) => {
        e.preventDefault()
        onDalej()
      }}
      className="pauza"
    >
      <div>
        <h2 id="pauza-tytul" className="text-7xl leading-none tytul text-akcent">
          {T.limit.pauza}
        </h2>
        <p className="mt-3 text-xl leading-snug">{T.limit.pauzaOpis}</p>
        <button type="button" autoFocus onClick={onDalej} className="przycisk mt-6 min-h-16 w-[calc(100%-8px)] text-3xl tytul">
          {T.limit.grajDalej}
        </button>
        <button type="button" onClick={onMenu} className="mt-3 min-h-12 w-full cursor-pointer text-xl font-semibold text-przygaszony hover:text-tekst">
          {T.ekranGry.menu}
        </button>
      </div>
    </dialog>
  )
}
