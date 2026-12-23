import type { Fakt } from '../gra/ciekawostki'
import { T } from '../teksty'

export function Ciekawostka({ auto, tekst }: Fakt) {
  return (
    <aside className="mt-4 text-xl leading-snug niski:mt-3 niski:text-lg niski:leading-tight">
      <h2 className="font-bold text-akcent">{T.ciekawostka.ciekawostka} {auto}</h2>
      <p>{tekst}</p>
    </aside>
  )
}
