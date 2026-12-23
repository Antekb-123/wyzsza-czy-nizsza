import { useState } from 'react'
import { zdarzenie } from '../gra/pomiar'
import { udostepnij } from '../gra/udostepnij'

type Props = { tekst: string; className?: string }

export function PrzyciskUdostepniania({ tekst, className = '' }: Props) {
  const [stan, setStan] = useState<'gotowe' | 'skopiowano' | 'recznie'>('gotowe')

  const klik = async () => {
    zdarzenie('udostepnij', { co: 'wynik gry' })
    const wynik = await udostepnij(tekst)
    if (wynik === 'blad') return setStan('recznie')
    if (wynik !== 'skopiowano') return
    setStan('skopiowano')
    setTimeout(() => setStan('gotowe'), 2500)
  }

  return (
    <>
      {stan === 'recznie' && (
        <label className="text-lg">
          Nie udało się skopiować. Zaznacz i skopiuj tekst:
          <textarea
            readOnly
            rows={4}
            value={tekst}
            onFocus={(e) => e.target.select()}
            className="mt-1 w-full bg-powierzchnia p-3"
          />
        </label>
      )}
      <button type="button" onClick={klik} className={`przycisk min-h-16 text-2xl tytul ${className}`}>
        <span aria-live="polite">{stan === 'skopiowano' ? 'Skopiowano! Wklej znajomym' : 'Udostępnij wynik'}</span>
      </button>
    </>
  )
}
