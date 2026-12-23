import { useEffect, useRef } from 'react'
import { czytajZgode, zapiszZgode } from '../gra/reklamy'
import { T } from '../teksty'

/** Pytanie o reklamy personalizowane. Oba przyciski są takie same, a zamknięcie okna znaczy „nie”. */
export function OknoCookies({ onDecyzja, onPrywatnosc }: { onDecyzja: () => void; onPrywatnosc: () => void }) {
  const okno = useRef<HTMLDialogElement>(null)
  const obecna = czytajZgode()
  useEffect(() => {
    if (!okno.current?.open) okno.current?.showModal()
  }, [])
  const wybierz = (personalizowane: boolean) => {
    zapiszZgode(personalizowane)
    onDecyzja()
  }
  return (
    <dialog
      ref={okno}
      aria-labelledby="cookies-tytul"
      onCancel={(e) => {
        e.preventDefault()
        if (obecna) onDecyzja() // tylko podejrzenie ustawień, nic się nie zmienia
        else wybierz(false)
      }}
      className="okno max-w-md! p-5"
    >
      <h2 id="cookies-tytul" className="text-3xl leading-none tytul">
        {T.oknoCookies.cookiesIReklamy}
      </h2>
      <p className="mt-3 text-lg leading-snug">
        {T.oknoCookies.darmowaGraUtrzymujeSie}
      </p>
      <p className="mt-2 text-lg leading-snug">
        {T.oknoCookies.jesliSieNieZgodzisz}
      </p>
      {obecna && (
        <p className="mt-2 text-lg leading-snug">
          {T.oknoCookies.teraz} <strong className="text-akcent">{obecna.personalizowane ? T.oknoCookies.zgoda : T.oknoCookies.brakZgody}</strong>
        </p>
      )}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => wybierz(false)} className="przycisk przycisk-cyjan min-h-14 px-2 text-2xl leading-none tytul">
          {T.oknoCookies.nieZgadzamSie}
        </button>
        <button type="button" onClick={() => wybierz(true)} className="przycisk przycisk-cyjan min-h-14 px-2 text-2xl leading-none tytul">
          {T.oknoCookies.zgadzamSie}
        </button>
      </div>
      <button type="button" onClick={onPrywatnosc} className="mt-2 min-h-11 w-full cursor-pointer text-lg text-przygaszony underline underline-offset-4 hover:text-tekst">
        {T.oknoCookies.prywatnoscSzczegoly}
      </button>
    </dialog>
  )
}
