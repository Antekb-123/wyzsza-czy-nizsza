import { useState } from 'react'
import { zdarzenie } from '../gra/pomiar'
import { kopiuj, moznaUdostepnic, oknoUdostepniania, tekstWyscigu } from '../gra/udostepnij'
import type { Przejazd } from '../gra/zasady'
import { ObrazekWyniku } from './ObrazekWyniku'
import { T } from '../teksty'

type Props = { data: string; przebieg: Przejazd[]; seria: number }

export function UdostepnijWyscig({ data, przebieg, seria }: Props) {
  const [stan, setStan] = useState<'gotowe' | 'skopiowano' | 'recznie'>('gotowe')
  const [obrazek, setObrazek] = useState(false)
  const tekst = tekstWyscigu(data, przebieg, seria)

  const skopiuj = async () => {
    if ((await kopiuj(tekst)) === 'blad') return setStan('recznie')
    setStan('skopiowano')
    setTimeout(() => setStan('gotowe'), 2500)
  }
  const udostepnij = async () => {
    zdarzenie('udostepnij', { co: 'okno telefonu' })
    if (!(await oknoUdostepniania({ text: tekst }))) skopiuj()
  }

  return (
    <div className="flex flex-col gap-2">
      <div className={`grid gap-2 ${moznaUdostepnic ? 'grid-cols-2' : ''}`}>
        <button type="button" onClick={() => {
            zdarzenie('udostepnij', { co: 'kopiuj' })
            skopiuj()
          }} className="przycisk min-h-14 text-2xl leading-none tytul">
          <span aria-live="polite">{stan === 'skopiowano' ? T.wspolne.skopiowano : T.udostepnijWyscig.kopiujWynik}</span>
        </button>
        {moznaUdostepnic && (
          <button type="button" onClick={udostepnij} className="przycisk przycisk-cyjan min-h-14 text-2xl leading-none tytul">
            {T.udostepnijWyscig.udostepnij}
          </button>
        )}
      </div>
      {stan === 'recznie' && (
        <label className="text-lg">
          {T.udostepnijWyscig.nieUdaloSieSkopiowac}
          <textarea readOnly rows={6} value={tekst} onFocus={(e) => e.target.select()} className="mt-1 w-full bg-powierzchnia p-3" />
        </label>
      )}
      <button type="button" onClick={() => setObrazek(true)} className="przycisk przycisk-roz min-h-14 text-2xl leading-none tytul">
        {T.udostepnijWyscig.obrazekZWynikiem}
      </button>
      {obrazek && <ObrazekWyniku data={data} przebieg={przebieg} seria={seria} onZamknij={() => setObrazek(false)} />}
    </div>
  )
}
