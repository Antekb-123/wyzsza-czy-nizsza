import { podglad } from '../gra/pomiar'
import { czytajZgode, usunZgode } from '../gra/reklamy'
import { czytajKod, GRY_DZIENNIE, ustawTest, ustawZuzyte, usunKod } from '../gra/sprzedaz'

/** Skróty dla autora gry. Widać je tylko w trybie testowym. */
export function PanelTestowy({ onZmiana }: { onZmiana: () => void }) {
  const skrot = (nazwa: string, zrob: () => void) => (
    <button
      type="button"
      onClick={() => {
        zrob()
        onZmiana()
      }}
      className="min-h-11 cursor-pointer px-3 text-lg leading-tight font-bold outline-2 -outline-offset-2 outline-przygaszony hover:bg-powierzchnia"
    >
      {nazwa}
    </button>
  )
  return (
    <section aria-labelledby="panel-testowy" className="border-2 border-dashed border-akcent p-4">
      <h2 id="panel-testowy" className="text-2xl leading-none tytul text-akcent">
        Tryb testowy
      </h2>
      <p className="mt-1 text-lg leading-snug">Zwykli gracze tego nie widzą. Mają teraz wszystko za darmo i bez limitów.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {skrot('Zużyj dzisiejsze gry', () => ustawZuzyte(GRY_DZIENNIE))}
        {skrot('Odnów dzisiejsze gry', () => ustawZuzyte(0))}
        {czytajKod() && skrot('Usuń kod', usunKod)}
        {czytajZgode() && skrot('Zapytaj znów o cookies', usunZgode)}
        {skrot('Wyłącz tryb testowy', () => ustawTest(false))}
      </div>
      <h3 className="mt-4 text-xl leading-none tytul">Zdarzenia do statystyk od otwarcia strony</h3>
      <p className="mt-1 text-lg leading-snug wrap-anywhere">{podglad.length ? podglad.slice(0, 12).join(' · ') : 'Jeszcze żadnych. Zagraj i wróć tutaj.'}</p>
    </section>
  )
}
