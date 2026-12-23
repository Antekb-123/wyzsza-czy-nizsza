import { useState, type CSSProperties, type ReactNode } from 'react'
import { kolorMarki } from '../dane/kolory'
import type { Auto } from '../gra/typy'
import { szerokoscNapisu } from '../gra/litery'
import { opisWersji } from '../gra/wersja'
import { Kadr } from './Kadr'
import { T } from '../teksty'

type Props = {
  auto: Auto
  children: ReactNode // wartość z opisem
  szerokosc: number // ile miejsca zajmie wartość, w wielokrotnościach jej wysokości
  ukryjRok: boolean
  szybko: boolean
  stan?: 'dobrze' | 'zle'
  zaWolno?: boolean
  premia?: boolean
}

export function KartaAuta({ auto, children, szerokosc, ukryjRok, szybko, stan, zaWolno, premia }: Props) {
  // Przy pytaniu o rok premiery nie wolno go podpowiadać.
  const rok = !ukryjRok && !auto.do_sprawdzenia.includes('rok') && auto.rok
  // Bez internetu zdjęcia, którego gracz jeszcze nie widział, nie ma skąd wziąć. Wtedy zostaje samo tło w kolorze marki.
  const [brakPliku, setBrakPliku] = useState(false)
  const zdjecie = brakPliku ? null : auto.zdjecie
  return (
    <article
      className={`karta-auta ${stan ? `karta-${stan}` : ''}`}
      style={
        {
          '--marka': kolorMarki(auto.marka),
          '--szer-wartosci': szerokosc,
          '--litery': szerokoscNapisu(auto.model), // długa nazwa dostaje mniejsze litery
          // Nazwa przejścia pozwala przeglądarce śledzić kartę, gdy zmienia miejsce.
          viewTransitionName: `auto-${auto.id}`,
          viewTransitionClass: szybko ? 'karta szybka' : 'karta',
        } as CSSProperties
      }
    >
      <div className="karta-foto">
        {zdjecie && <Kadr zdjecie={zdjecie} kadr={auto.kadr} onBlad={() => setBrakPliku(true)} />}
        {(stan || zaWolno) && (
          <span className={`karta-stempel wyskok tytul ${zaWolno ? 'bg-akcent' : stan === 'dobrze' ? 'bg-dobrze' : 'bg-zle'}`}>
            {zaWolno ? T.limit.zaWolno : stan === 'dobrze' ? T.kartaAuta.dobrze : T.kartaAuta.pudlo}
          </span>
        )}
        {premia && <span className="karta-stempel karta-premia wyskok tytul">{T.limit.premia}</span>}
        {zdjecie?.zrodlo === 'commons' && (
          <a href={zdjecie.link} target="_blank" rel="noreferrer" className="karta-autor">
            {/* Długie nazwisko może się skrócić, ale licencja musi być widoczna. */}
            <span className="truncate">
              {T.kartaAuta.fot} {zdjecie.autor}
            </span>
            <span className="shrink-0 whitespace-pre">, {zdjecie.licencja}</span>
          </a>
        )}
      </div>
      <div className="karta-dane">
        <header className="min-w-0">
          <p className="karta-marka">{auto.marka}</p>
          <h2 className="karta-model tytul">{auto.model}</h2>
          <p className="karta-wersja">
            {rok && `${rok} · `}
            {opisWersji(auto.wersja)}
          </p>
        </header>
        {children}
      </div>
    </article>
  )
}
