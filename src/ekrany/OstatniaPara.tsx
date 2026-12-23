import { useState } from 'react'
import { type Runda, wartosc } from '../gra/zasady'
import { SzczegolyAut } from './SzczegolyAut'
import { T } from '../teksty'

/** Para, na której gracz się pomylił, z odsłoniętymi wartościami. */
export function OstatniaPara({ lewe, prawe, kategoria }: Runda) {
  const [otwarte, setOtwarte] = useState(false)
  return (
    <div className="mt-6 bg-powierzchnia px-5 py-3 text-xl niski:mt-3 niski:py-1">
      <dl>
      {[lewe, prawe].map((auto) => (
        <div key={auto.id} className="flex items-baseline justify-between gap-4 py-1">
          <dt>
            {auto.marka} {auto.model}
          </dt>
          <dd className="shrink-0 text-2xl tytul tabular-nums">
            {kategoria.formatuj(wartosc(auto, kategoria.id)!)} {kategoria.jednostka}
          </dd>
        </div>
      ))}
      </dl>
      <button type="button" onClick={() => setOtwarte(true)} className="-mb-2 min-h-11 cursor-pointer text-lg text-przygaszony underline underline-offset-4 hover:text-tekst">
        {T.ostatniaPara.zobaczDaneObuAut}
      </button>
      {otwarte && <SzczegolyAut auta={[lewe, prawe]} pytanie={kategoria} onZamknij={() => setOtwarte(false)} />}
    </div>
  )
}
