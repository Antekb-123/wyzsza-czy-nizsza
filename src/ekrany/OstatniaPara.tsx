import { type Runda, wartosc } from '../gra/zasady'

/** Para, na której gracz się pomylił, z odsłoniętymi wartościami. */
export function OstatniaPara({ lewe, prawe, kategoria }: Runda) {
  return (
    <dl className="mt-6 rounded-2xl bg-powierzchnia px-5 py-3 text-xl niski:mt-3 niski:py-1">
      {[lewe, prawe].map((auto) => (
        <div key={auto.id} className="flex items-baseline justify-between gap-4 py-1">
          <dt>
            {auto.marka} {auto.model}
          </dt>
          <dd className="shrink-0 text-2xl font-extrabold tabular-nums">
            {kategoria.formatuj(wartosc(auto, kategoria.id)!)} {kategoria.jednostka}
          </dd>
        </div>
      ))}
    </dl>
  )
}
