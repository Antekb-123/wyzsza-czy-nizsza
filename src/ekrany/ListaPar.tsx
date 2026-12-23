import { useState } from 'react'
import type { Auto } from '../gra/typy'
import { type Przejazd, type Runda, wartosc } from '../gra/zasady'
import { IkonaKategorii } from './IkonaKategorii'
import { SzczegolyAut } from './SzczegolyAut'

type Props = { pary: (Runda | null)[]; przebieg: Przejazd[] }

/** Dziennik wyścigu: wszystkie pary z wartościami i odpowiedziami gracza. */
export function ListaPar({ pary, przebieg }: Props) {
  const [otwarta, setOtwarta] = useState<Runda | null>(null)
  return (
    <>
      <ol className="mt-3 flex flex-col gap-2.5">
        {pary.map((para, i) => {
          const jazda = przebieg[i]
          if (!jazda) return null
          if (!para)
            return (
              <li key={i} className="bg-powierzchnia px-3 py-2 text-lg text-przygaszony">
                {i + 1}. Tego auta nie ma już w grze. {jazda.dobrze ? '✅' : '❌'}
              </li>
            )
          const { kategoria: k } = para
          const wiersz = (auto: Auto) => (
            <span className="flex items-baseline justify-between gap-3">
              <span className="text-lg leading-snug">
                {auto.marka} {auto.model}
              </span>
              <span className="shrink-0 text-2xl leading-tight tytul">
                {k.formatuj(wartosc(auto, k.id)!)} {k.jednostka}
              </span>
            </span>
          )
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => setOtwarta(para)}
                className={`block w-full cursor-pointer border-l-4 bg-powierzchnia px-3 py-2 text-left hover:bg-[#3a2e78] ${jazda.dobrze ? 'border-dobrze' : 'border-zle'}`}
              >
                <span className="flex items-center gap-2 text-base leading-tight text-przygaszony">
                  {i + 1}.
                  <span style={{ color: k.kolor }}>
                    <IkonaKategorii kategoria={k} className="size-4" />
                  </span>
                  {k.nazwa}
                </span>
                {wiersz(para.lewe)}
                {wiersz(para.prawe)}
                <span className="mt-0.5 flex items-center justify-between gap-3 text-base leading-tight">
                  <span>
                    <span className="text-przygaszony">Twoja odpowiedź:</span> {k[jazda.wybor].duzy.toLowerCase()}{' '}
                    <span role="img" aria-label={jazda.dobrze ? 'dobrze' : 'źle'}>
                      {jazda.dobrze ? '✅' : '❌'}
                    </span>
                  </span>
                  <span className="text-przygaszony underline underline-offset-2">szczegóły</span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      {otwarta && <SzczegolyAut auta={[otwarta.lewe, otwarta.prawe]} pytanie={otwarta.kategoria} onZamknij={() => setOtwarta(null)} />}
    </>
  )
}
