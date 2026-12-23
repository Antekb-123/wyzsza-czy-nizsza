import { dziennik, ILE_PAR } from '../gra/dzien'
import { ileDni } from '../gra/udostepnij'

const srednia = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 1 })

export function Dziennik({ dzis }: { dzis: string }) {
  const d = dziennik(dzis)
  const liczby = [
    ['Seria', ileDni(d.seria)],
    ['Rozegrane', d.rozegrane],
    ['Średni wynik', d.srednia === null ? '–' : srednia.format(d.srednia)],
    ['Najlepszy', `${d.najlepszy}/${ILE_PAR}`],
  ]
  return (
    <section>
      <h2 className="text-3xl tytul">Dziennik kierowcy</h2>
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
