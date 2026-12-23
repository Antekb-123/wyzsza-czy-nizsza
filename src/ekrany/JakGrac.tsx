import { PrzyciskDzwieku } from '../efekty/PrzyciskDzwieku'
import { Maskotka } from '../swiat/Maskotka'
import { Neon } from './Neon'

/** Pokazuje się tylko przy pierwszym wejściu do gry. */
export function JakGrac({ onDalej }: { onDalej: () => void }) {
  return (
    <main className="panel relative mx-auto flex max-w-md flex-col justify-between gap-8 p-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:justify-center">
      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3">
        <PrzyciskDzwieku />
      </div>
      <div>
        <Neon />
        <h2 className="mt-10 text-3xl tytul text-akcent niski:mt-6">Jak grać</h2>
        <p className="mt-2 text-2xl leading-snug">
          Widzisz dwa auta, ale wartość tylko jednego z nich. Zgadnij, czy drugie ma więcej, czy mniej. Za dobrą odpowiedź
          dostajesz punkt, a pomyłka kończy grę, chyba że uratuje Cię joker.
        </p>
        <p className="mt-3 text-xl leading-snug">
          W codziennym Wyścigu dnia zawsze jedziesz wszystkie 15 par do końca. Każdy gracz ma te same pary i jedną próbę.
        </p>
      </div>
      <button type="button" onClick={onDalej} className="przycisk min-h-20 text-3xl tytul">
        Zaczynamy
      </button>
      <Maskotka mina="cieszy" />
    </main>
  )
}
