import { PrzyciskDzwieku } from '../efekty/PrzyciskDzwieku'
import { Maskotka } from '../swiat/Maskotka'
import { Neon } from './Neon'
import { T } from '../teksty'

/** Pokazuje się tylko przy pierwszym wejściu do gry. */
export function JakGrac({ onDalej }: { onDalej: () => void }) {
  return (
    <main className="panel relative mx-auto flex max-w-md flex-col justify-between gap-8 p-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:justify-center">
      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3">
        <PrzyciskDzwieku />
      </div>
      <div>
        <Neon />
        <h2 className="mt-10 text-3xl tytul text-akcent niski:mt-6">{T.jakGrac.jakGrac}</h2>
        <p className="mt-2 text-2xl leading-snug">
          {T.jakGrac.widziszDwaAutaAle}
        </p>
        <p className="mt-3 text-xl leading-snug">
          {T.jakGrac.wCodziennymWysciguDnia}
        </p>
      </div>
      <button type="button" onClick={onDalej} className="przycisk min-h-20 text-3xl tytul">
        {T.jakGrac.zaczynamy}
      </button>
      <Maskotka mina="cieszy" />
    </main>
  )
}
