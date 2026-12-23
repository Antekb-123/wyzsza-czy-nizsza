import { useState } from 'react'
import type { Auto } from '../gra/typy'
import { czyPremia, type Przejazd, type Runda, wartosc } from '../gra/zasady'
import { IkonaKategorii } from './IkonaKategorii'
import { SzczegolyAut } from './SzczegolyAut'
import { naSekundy } from '../gra/sekundy'
import { T } from '../teksty'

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
                {i + 1}{T.listaPar.tegoAutaNieMa} {jazda.dobrze ? '✅' : '❌'}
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
                    <span className="text-przygaszony">{T.listaPar.twojaOdpowiedz}</span> {jazda.wybor ? k[jazda.wybor].duzy.toLowerCase() : T.limit.bezOdpowiedzi}{' '}
                    <span role="img" aria-label={jazda.dobrze ? T.listaPar.dobrze : T.listaPar.zle}>
                      {jazda.dobrze ? '✅' : '❌'}
                    </span>
                    {jazda.wybor === null ? (
                      <strong className="ml-2 whitespace-nowrap text-akcent">{T.limit.zaWolno}</strong>
                    ) : (
                      jazda.czas !== undefined && <span className="ml-2 whitespace-nowrap">{jazda.czas === 0 ? T.limit.przedZielonym : naSekundy(jazda.czas)}</span>
                    )}
                    {czyPremia(jazda) && <strong className="ml-2 whitespace-nowrap text-[#6fdcff]">{T.limit.premia}</strong>}
                  </span>
                  <span className="shrink-0 text-przygaszony underline underline-offset-2">{T.listaPar.szczegoly}</span>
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
