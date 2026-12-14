import type { ReactNode } from 'react'
import { kolorMarki } from '../dane/kolory'
import type { Auto } from '../gra/typy'

type Props = { auto: Auto; children: ReactNode; ukryjRok: boolean; szybko: boolean; stan?: 'dobrze' | 'zle' }

const RAMKA = { dobrze: 'outline-dobrze', zle: 'outline-zle' }

export function KartaAuta({ auto, children, ukryjRok, szybko, stan }: Props) {
  return (
    <article
      className={`relative isolate flex min-h-0 flex-1 flex-col justify-between overflow-hidden rounded-3xl p-5 niski:p-4 outline-4 -outline-offset-4 duzy:p-8 ${stan ? RAMKA[stan] : 'outline-transparent'}`}
      // Nazwa przejścia pozwala przeglądarce śledzić kartę, gdy zmienia miejsce.
      style={{ backgroundColor: kolorMarki(auto.marka), viewTransitionName: `auto-${auto.id}`, viewTransitionClass: szybko ? 'karta szybka' : 'karta' }}
    >
      {auto.obrazek && (
        <img
          src={`${import.meta.env.BASE_URL}auta/${auto.obrazek}`}
          alt=""
          className="absolute inset-0 -z-10 size-full object-cover opacity-60"
        />
      )}
      <header>
        <p className="flex justify-between gap-4 text-xl font-semibold niski:text-lg niski:leading-tight duzy:text-2xl">
          <span>{auto.marka}</span>
          {/* Przy pytaniu o rok premiery nie wolno go podpowiadać. */}
          {!ukryjRok && !auto.do_sprawdzenia.includes('rok') && <span className="tabular-nums">{auto.rok}</span>}
        </p>
        <h2 className="text-5xl leading-[0.95] font-extrabold niski:text-4xl duzy:text-7xl">{auto.model}</h2>
        <p className="mt-1 text-xl font-semibold niski:text-lg niski:leading-tight duzy:text-2xl">{auto.wersja}</p>
      </header>
      {children}
    </article>
  )
}
