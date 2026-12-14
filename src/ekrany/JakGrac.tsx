import { PrzyciskDzwieku } from '../efekty/PrzyciskDzwieku'

/** Pokazuje się tylko przy pierwszym wejściu do gry. */
export function JakGrac({ onDalej }: { onDalej: () => void }) {
  return (
    <main className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-between gap-8 p-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:justify-center">
      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3">
        <PrzyciskDzwieku />
      </div>
      <div>
        <h1 className="text-7xl leading-none font-extrabold niski:text-6xl">
          Wyższa <br />
          czy niższa
        </h1>
        <h2 className="mt-10 text-3xl font-extrabold text-akcent niski:mt-6">Jak grać</h2>
        <p className="mt-2 text-2xl leading-snug">
          Widzisz dwa auta, ale wartość tylko jednego z nich. Zgadnij, czy drugie ma więcej, czy mniej. Za dobrą odpowiedź
          dostajesz punkt, a pomyłka kończy grę, chyba że uratuje Cię joker.
        </p>
      </div>
      <button type="button" onClick={onDalej} className="przycisk min-h-20 text-3xl font-extrabold">
        Zaczynamy
      </button>
    </main>
  )
}
