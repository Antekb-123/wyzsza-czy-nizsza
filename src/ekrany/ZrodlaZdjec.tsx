import { AUTA } from '../dane/paczki'

const ZDJECIA = AUTA.flatMap(({ id, marka, model, zdjecie }) => (zdjecie?.zrodlo === 'commons' ? [{ id, nazwa: `${marka} ${model}`, ...zdjecie }] : [])).sort(
  (a, b) => a.nazwa.localeCompare(b.nazwa, 'pl', { numeric: true }),
)
const LINK = 'underline decoration-przygaszony underline-offset-2 hover:decoration-tekst'

export function ZrodlaZdjec({ onMenu }: { onMenu: () => void }) {
  return (
    <main className="mx-auto min-h-dvh max-w-2xl p-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <button type="button" onClick={onMenu} className="-ml-3 min-h-11 cursor-pointer rounded-xl px-3 text-xl font-semibold text-przygaszony hover:text-tekst">
        ‹ Menu
      </button>
      <h1 className="tytul mt-2 text-6xl leading-none">Źródła zdjęć</h1>
      <p className="mt-3 max-w-prose text-lg leading-snug">
        Zdjęcia pochodzą z Wikimedia Commons i są na wolnych licencjach. Na potrzeby gry zostały zmniejszone, skompresowane i są przycinane do
        kształtu karty. Te wersje są dostępne na takich samych licencjach jak oryginały. Autorzy zdjęć nie są związani z grą.
      </p>
      <ul className="mt-5 divide-y divide-powierzchnia">
        {ZDJECIA.map((z) => (
          <li key={z.id} className="py-2.5 text-lg leading-snug">
            <a href={z.link} target="_blank" rel="noreferrer" className={`font-bold ${LINK}`}>
              {z.nazwa}
            </a>
            <span className="block text-base wrap-anywhere text-przygaszony">
              fot. {z.autor},{' '}
              {z.licencjaLink ? (
                <a href={z.licencjaLink} target="_blank" rel="noreferrer" className={LINK}>
                  {z.licencja}
                </a>
              ) : (
                z.licencja
              )}
            </span>
          </li>
        ))}
      </ul>
    </main>
  )
}
