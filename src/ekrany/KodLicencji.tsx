import { useState } from 'react'
import { T } from '../teksty'

/** Kod do przepisania na inne urządzenie. */
export function KodLicencji({ kod }: { kod: string }) {
  const [stan, setStan] = useState('')
  return (
    <div>
      <p className="ramka-led mx-1 px-2 py-3 text-center text-[clamp(1.35rem,7vw,2rem)] leading-none tytul text-akcent select-all">{kod}</p>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(kod)
            setStan(T.wspolne.skopiowano)
          } catch {
            setStan(T.kodLicencji.zaznaczKodISkopiuj)
          }
          setTimeout(() => setStan(''), 2500)
        }}
        className="przycisk przycisk-ciemny mt-4 min-h-12 w-[calc(100%-6px)] px-3 text-xl tytul"
      >
        <span aria-live="polite">{stan || T.kodLicencji.kopiujKod}</span>
      </button>
    </div>
  )
}
