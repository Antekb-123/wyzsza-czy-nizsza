import { useEffect, useRef } from 'react'
import { czytajZgode, zapiszZgode } from '../gra/reklamy'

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
        Cookies i reklamy
      </h2>
      <p className="mt-3 text-lg leading-snug">
        Darmowa gra utrzymuje się z reklam. Czy dostawca reklam może używać cookies, żeby dobierać je do Twoich zainteresowań?
      </p>
      <p className="mt-2 text-lg leading-snug">
        Jeśli się nie zgodzisz, reklamy będą, ale bez cookies reklamowych i bez dopasowania. Gra działa tak samo. Zdanie zmienisz w każdej chwili w Profilu.
      </p>
      {obecna && (
        <p className="mt-2 text-lg leading-snug">
          Teraz: <strong className="text-akcent">{obecna.personalizowane ? 'zgoda' : 'brak zgody'}</strong>
        </p>
      )}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => wybierz(false)} className="przycisk przycisk-cyjan min-h-14 px-2 text-2xl leading-none tytul">
          Nie zgadzam się
        </button>
        <button type="button" onClick={() => wybierz(true)} className="przycisk przycisk-cyjan min-h-14 px-2 text-2xl leading-none tytul">
          Zgadzam się
        </button>
      </div>
      <button type="button" onClick={onPrywatnosc} className="mt-2 min-h-11 w-full cursor-pointer text-lg text-przygaszony underline underline-offset-4 hover:text-tekst">
        Prywatność: szczegóły
      </button>
    </dialog>
  )
}
