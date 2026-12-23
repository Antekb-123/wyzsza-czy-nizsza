import { dziennik, ILE_PAR } from '../gra/dzien'
import { ileDni } from '../gra/udostepnij'
import { JEZYK, T } from '../teksty'

const srednia = new Intl.NumberFormat(JEZYK, { maximumFractionDigits: 1 })

export function Dziennik({ dzis }: { dzis: string }) {
  const d = dziennik(dzis)
  const liczby = [
    [T.dziennik.seria, ileDni(d.seria)],
    [T.dziennik.rozegrane, d.rozegrane],
    [T.dziennik.sredniWynik, d.srednia === null ? '–' : srednia.format(d.srednia)],
    [T.dziennik.najlepszy, `${d.najlepszy}/${ILE_PAR}`],
  ]
  return (
    <section>
      <h2 className="text-3xl tytul">{T.dziennik.dziennikKierowcy}</h2>
      <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-3">
        {liczby.map(([nazwa, liczba]) => (
          <div key={nazwa} className="flex flex-col-reverse">
            <dt className="text-lg leading-tight text-przygaszony">{nazwa}</dt>
            <dd className="text-4xl leading-none tytul tabular-nums">{liczba}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
