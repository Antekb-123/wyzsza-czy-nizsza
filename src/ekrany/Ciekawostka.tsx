import type { Fakt } from '../gra/ciekawostki'

export function Ciekawostka({ auto, tekst }: Fakt) {
  return (
    <aside className="mt-4 text-xl leading-snug niski:mt-3 niski:text-lg niski:leading-tight">
      <h2 className="font-extrabold text-akcent">💡 Ciekawostka: {auto}</h2>
      <p>{tekst}</p>
    </aside>
  )
}
