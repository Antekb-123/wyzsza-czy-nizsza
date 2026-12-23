import { Konfetti } from '../efekty/Konfetti'
import { czytajKod } from '../gra/sprzedaz'
import { Maskotka } from '../swiat/Maskotka'
import { KodLicencji } from './KodLicencji'
import { T } from '../teksty'

export function EkranPodziekowania({ zakup, onGraj, onMenu }: { zakup: boolean; onGraj: () => void; onMenu: () => void }) {
  const kod = czytajKod()
  return (
    <main className="panel relative mx-auto flex max-w-md flex-col justify-between gap-6 p-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <Konfetti />
      <div>
        <h1 className="text-5xl leading-none tytul">{zakup ? T.ekranPodziekowania.dziekujemyZaZakup : T.ekranPodziekowania.graOdblokowana}</h1>
        <p className="mt-3 text-xl leading-snug">
          {T.ekranPodziekowania.maszWersjeBezLimitu}
        </p>
        {kod && (
          <section aria-labelledby="twoj-kod" className="mt-6">
            <h2 id="twoj-kod" className="mb-3 text-3xl leading-none tytul">
              {T.ekranPodziekowania.twojKod}
            </h2>
            <KodLicencji kod={kod} />
            <p className="mt-3 text-lg leading-snug text-przygaszony">
              {T.ekranPodziekowania.zapiszGoTymSamym}
            </p>
          </section>
        )}
      </div>
      <div className="flex flex-col gap-3">
        <button type="button" onClick={onGraj} className="przycisk min-h-20 text-3xl tytul">
          {T.ekranPodziekowania.wybierzPaczke}
        </button>
        <button type="button" onClick={onMenu} className="min-h-12 cursor-pointer text-xl font-semibold text-przygaszony hover:text-tekst">
          {T.ekranPodziekowania.menu}
        </button>
      </div>
      <Maskotka mina="szaleje" />
    </main>
  )
}
