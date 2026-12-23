import { type FormEvent, useState } from 'react'
import { KATEGORIE } from '../gra/kategorie'
import type { Auto } from '../gra/typy'
import { opisWersji } from '../gra/wersja'
import { wartosc } from '../gra/zasady'
import { czyZgloszenia, wyslijZgloszenie } from '../gra/zgloszenia'

/** Przycisk pod danymi auta, który rozwija krótki formularz. */
export function ZglosBlad({ auto, pytanie }: { auto: Auto; pytanie?: string }) {
  const [stan, setStan] = useState<'zwiniety' | 'formularz' | 'wysylam' | 'wyslane' | 'proba' | 'blad'>('zwiniety')
  const [co, setCo] = useState(pytanie ?? 'moc')
  const [uwagi, setUwagi] = useState('')
  if (!czyZgloszenia()) return null

  const wyslij = async (e: FormEvent) => {
    e.preventDefault()
    setStan('wysylam')
    const k = KATEGORIE.find((x) => x.id === co)
    const w = k && wartosc(auto, k.id)
    setStan(
      await wyslijZgloszenie({
        auto: `${auto.marka} ${auto.model}, ${opisWersji(auto.wersja)}`,
        id: auto.id,
        co: k?.nazwa ?? co,
        w_grze: k ? (w === null ? 'brak danych' : `${k.formatuj(w!)} ${k.jednostka}`) : '-',
        uwagi: uwagi.trim(),
      }),
    )
  }

  if (stan === 'zwiniety')
    return (
      <button type="button" onClick={() => setStan('formularz')} className="mt-2 min-h-11 cursor-pointer text-lg text-przygaszony underline underline-offset-4 hover:text-tekst">
        Zgłoś błąd w danych
      </button>
    )
  if (stan === 'wyslane' || stan === 'proba')
    return (
      <p role="status" className="mt-3 text-lg leading-snug font-bold text-dobrze">
        {stan === 'wyslane' ? 'Dzięki! Sprawdzimy to.' : 'Tryb testowy: formularz działa, ale nic nie zostało wysłane.'}
      </p>
    )
  return (
    <form onSubmit={wyslij} className="mt-3 flex flex-col gap-3 bg-powierzchnia p-3 text-lg">
      <label>
        Co się nie zgadza?
        <select value={co} onChange={(e) => setCo(e.target.value)} className="mt-1 block min-h-11 w-full bg-[#0f0b26] px-2">
          {KATEGORIE.map((k) => (
            <option key={k.id} value={k.id}>
              {k.nazwa}
            </option>
          ))}
          <option value="zdjecie">Zdjęcie</option>
          <option value="inne">Coś innego</option>
        </select>
      </label>
      <label>
        Jak powinno być i skąd to wiesz?
        <textarea required rows={3} maxLength={500} value={uwagi} onChange={(e) => setUwagi(e.target.value)} className="mt-1 block w-full bg-[#0f0b26] p-2" />
      </label>
      <p className="text-base leading-snug text-przygaszony">Nie podawaj swoich danych. Zgłoszenie jest anonimowe, więc nie odpiszemy.</p>
      {stan === 'blad' && (
        <p role="alert" className="font-bold text-zle">
          Nie udało się wysłać. Spróbuj jeszcze raz za chwilę.
        </p>
      )}
      <button type="submit" disabled={stan === 'wysylam'} className="przycisk przycisk-cyjan min-h-12 text-xl tytul">
        {stan === 'wysylam' ? 'Wysyłam…' : 'Wyślij zgłoszenie'}
      </button>
    </form>
  )
}
