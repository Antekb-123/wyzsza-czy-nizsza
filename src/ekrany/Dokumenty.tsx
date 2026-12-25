import { Fragment } from 'react'
import { T } from '../teksty'
import { Naglowek } from './Naglowek'

// Treść jest w src/teksty/pl.ts. Dopóki są w niej miejsca w [nawiasach kwadratowych], na górze strony jest ostrzeżenie. Adresy: ?strona=regulamin i ?strona=prywatnosc
export type Dokument = 'regulamin' | 'prywatnosc'

/** Miejsca do uzupełnienia świecą na żółto, a adresy stron i e-maile są linkami. */
const zLinkami = (tekst: string) =>
  tekst.split(/(\[[^\]]+\]|https:\/\/[^\s,]*[^\s,.]|[\w.]+@[\w.]+\w)/).map((czesc, i) =>
    czesc.startsWith('[') ? (
      <mark key={i} className="bg-akcent px-1 text-tlo">
        {czesc}
      </mark>
    ) : /^https:|@/.test(czesc) ? (
      <a key={i} href={czesc.includes('@') ? `mailto:${czesc}` : czesc} className="underline underline-offset-4 hover:text-akcent">
        {czesc}
      </a>
    ) : (
      <Fragment key={i}>{czesc}</Fragment>
    ),
  )

export function EkranDokumentu({ ktory, powrot, onPowrot }: { ktory: Dokument; powrot: string; onPowrot: () => void }) {
  const { tytul, punkty } = T.dokumenty[ktory]
  const szkic = punkty.some(([, akapity]) => akapity.some((a) => a.includes('[')))
  return (
    <main className="panel mx-auto flex max-w-2xl flex-col gap-6 p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <Naglowek tytul={tytul} powrot={powrot} onPowrot={onPowrot} />
      {szkic && (
        <p role="note" className="border-2 border-dashed border-akcent p-4 text-lg leading-snug">
          <strong className="text-akcent">{T.dokument.szkic}</strong> {T.dokument.szkicOpis}
        </p>
      )}
      {punkty.map(([naglowek, akapity]) => (
        <section key={naglowek}>
          <h2 className="text-2xl leading-tight tytul">{naglowek}</h2>
          {akapity.map((a) => (
            <p key={a} className="mt-2 max-w-prose text-lg leading-normal wrap-anywhere">
              {zLinkami(a)}
            </p>
          ))}
        </section>
      ))}
    </main>
  )
}
