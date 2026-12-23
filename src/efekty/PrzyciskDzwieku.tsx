import { useState } from 'react'
import { czyWyciszone, dzwiek, ustawWyciszenie } from './dzwiek'
import { T } from '../teksty'

export function PrzyciskDzwieku() {
  const [wyciszone, setWyciszone] = useState(czyWyciszone)

  const przelacz = () => {
    ustawWyciszenie(!wyciszone)
    setWyciszone(!wyciszone)
    dzwiek.klik() // słychać tylko po włączeniu
  }

  return (
    <button
      type="button"
      onClick={przelacz}
      aria-label={wyciszone ? T.przyciskDzwieku.wlaczDzwiek : T.przyciskDzwieku.wyciszDzwiek}
      className="grid size-11 shrink-0 cursor-pointer place-items-center text-przygaszony hover:text-tekst"
    >
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" />
        {wyciszone ? <path d="m16 9 6 6m0-6-6 6" /> : <path d="M15.5 9a4 4 0 0 1 0 6M18.5 6a8 8 0 0 1 0 12" />}
      </svg>
    </button>
  )
}
