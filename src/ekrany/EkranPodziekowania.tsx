import { Konfetti } from '../efekty/Konfetti'
import { czytajKod } from '../gra/sprzedaz'
import { Maskotka } from '../swiat/Maskotka'
import { KodLicencji } from './KodLicencji'

export function EkranPodziekowania({ zakup, onGraj, onMenu }: { zakup: boolean; onGraj: () => void; onMenu: () => void }) {
  const kod = czytajKod()
  return (
    <main className="panel relative mx-auto flex max-w-md flex-col justify-between gap-6 p-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <Konfetti />
      <div>
        <h1 className="text-5xl leading-none tytul">{zakup ? 'Dziękujemy za zakup!' : 'Gra odblokowana!'}</h1>
        <p className="mt-3 text-xl leading-snug">
          Masz wersję Bez limitu: wszystkie paczki, całe archiwum i gra bez końca naprawdę bez końca.
        </p>
        {kod && (
          <section aria-labelledby="twoj-kod" className="mt-6">
            <h2 id="twoj-kod" className="mb-3 text-3xl leading-none tytul">
              Twój kod
            </h2>
            <KodLicencji kod={kod} />
            <p className="mt-3 text-lg leading-snug text-przygaszony">
              Zapisz go. Tym samym kodem odblokujesz grę na innym urządzeniu albo po wyczyszczeniu przeglądarki. Tutaj znajdziesz go też w Profilu.
            </p>
          </section>
        )}
      </div>
      <div className="flex flex-col gap-3">
        <button type="button" onClick={onGraj} className="przycisk min-h-20 text-3xl tytul">
          Wybierz paczkę
        </button>
        <button type="button" onClick={onMenu} className="min-h-12 cursor-pointer text-xl font-semibold text-przygaszony hover:text-tekst">
          Menu
        </button>
      </div>
      <Maskotka mina="szaleje" />
    </main>
  )
}
