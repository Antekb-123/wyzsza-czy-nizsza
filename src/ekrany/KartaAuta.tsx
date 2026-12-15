import { useState, type CSSProperties, type ReactNode } from 'react'
import { kolorMarki } from '../dane/kolory'
import type { Auto } from '../gra/typy'

type Props = { auto: Auto; children: ReactNode; ukryjRok: boolean; szybko: boolean; stan?: 'dobrze' | 'zle' }

const RAMKA = { dobrze: 'outline-dobrze', zle: 'outline-zle' }
const WYNIK = { dobrze: 'bg-dobrze', zle: 'bg-zle' }

export function KartaAuta({ auto, children, ukryjRok, szybko, stan }: Props) {
  // Przy pytaniu o rok premiery nie wolno go podpowiadać.
  const rok = !ukryjRok && !auto.do_sprawdzenia.includes('rok') && auto.rok
  // Bez internetu zdjęcia, którego gracz jeszcze nie widział, nie ma skąd wziąć. Wtedy karta wygląda jak bez zdjęcia.
  const [brakPliku, setBrakPliku] = useState(false)
  const zdjecie = brakPliku ? null : auto.zdjecie
  return (
    <article
      className={`karta-auta relative isolate flex min-h-0 flex-1 flex-col justify-between overflow-hidden rounded-3xl p-4 niski:py-3 malutki:py-2 outline-4 -outline-offset-4 duzy:p-8 ${stan ? RAMKA[stan] : 'outline-transparent'}`}
      // Nazwa przejścia pozwala przeglądarce śledzić kartę, gdy zmienia miejsce.
      style={{ '--marka': kolorMarki(auto.marka), viewTransitionName: `auto-${auto.id}`, viewTransitionClass: szybko ? 'karta szybka' : 'karta' } as CSSProperties}
    >
      {zdjecie && (
        <img
          src={`${import.meta.env.BASE_URL}auta/${zdjecie.plik}`}
          alt=""
          onError={() => setBrakPliku(true)}
          className="absolute inset-0 -z-20 size-full object-cover object-[50%_60%]"
        />
      )}
      <header className={zdjecie ? 'podklad podklad-marka' : ''}>
        <p className="flex items-start justify-between gap-4 text-sm leading-tight font-bold tracking-[0.16em] uppercase duzy:text-lg">
          {auto.marka}
          {stan && (
            <span className={`wyskok tytul -mb-4 rounded-lg px-2.5 pt-1.5 pb-1 text-2xl leading-none tracking-normal text-tlo ${WYNIK[stan]}`}>
              {stan === 'dobrze' ? 'Dobrze!' : 'Pudło!'}
            </span>
          )}
        </p>
        {/* Długa nazwa dostaje mniejsze litery, żeby zmieściła się w jednej linii. */}
        <h2
          className="tytul mt-1 leading-none whitespace-nowrap text-[min(3.25rem,var(--miesci))] niski:text-[min(2.5rem,var(--miesci))] malutki:mt-0 malutki:text-[min(2rem,var(--miesci))] duzy:text-[min(5.5rem,var(--miesci))]"
          style={{ '--miesci': `${230 / auto.model.length}cqw` } as CSSProperties}
        >
          {auto.model}
        </h2>
        <p className="text-base leading-tight duzy:mt-1 duzy:text-xl">
          {rok && `${rok} · `}
          {auto.wersja}
        </p>
      </header>
      <div className={`ml-auto ${zdjecie ? 'podklad' : ''}`}>{children}</div>
      {zdjecie?.zrodlo === 'commons' && (
        <p className="podpis-zdjecia">
          <a href={zdjecie.link} target="_blank" rel="noreferrer" className="hover:underline">
            fot. {zdjecie.autor}, {zdjecie.licencja}
          </a>
        </p>
      )}
    </article>
  )
}
