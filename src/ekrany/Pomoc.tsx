import { czyZgloszenia } from '../gra/zgloszenia'
import { T } from '../teksty'
import { Naglowek } from './Naglowek'

/** Zasady i częste pytania, dostępne w każdej chwili z ekranu startowego. */
export function Pomoc({ onMenu }: { onMenu: () => void }) {
  const t = T.pomoc
  const faq = czyZgloszenia() ? [...t.faq, t.faqBlad] : t.faq
  return (
    <main className="panel mx-auto flex max-w-2xl flex-col gap-6 p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <Naglowek tytul={t.tytul} onPowrot={onMenu} />
      {t.zasady.map(([tytul, tekst]) => (
        <section key={tytul}>
          <h2 className="text-3xl leading-none tytul text-akcent">{tytul}</h2>
          <p className="mt-1 text-xl leading-snug">{tekst}</p>
        </section>
      ))}
      <section>
        <h2 className="text-3xl leading-none tytul text-akcent">{t.pytania}</h2>
        <div className="mt-3 flex flex-col gap-2.5">
          {faq.map(([pytanie, odpowiedz]) => (
            <details key={pytanie} className="bg-powierzchnia">
              <summary className="min-h-11 cursor-pointer px-4 py-3 text-xl leading-snug font-bold hover:bg-[#3a2e78]">{pytanie}</summary>
              <p className="px-4 pb-4 text-xl leading-snug">{odpowiedz}</p>
            </details>
          ))}
        </div>
      </section>
      <a href="auto/" className="grid min-h-12 place-items-center text-xl font-semibold text-przygaszony underline underline-offset-4 hover:text-tekst">
        {t.baza}
      </a>
    </main>
  )
}
