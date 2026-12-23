import { useRef, useState } from 'react'
import { czyMonitor, ustawMonitor } from '../efekty/monitor'
import { PACZKI } from '../dane/paczki'
import { dzisiaj } from '../gra/czas'
import { czytajSerie, ILE_PAR } from '../gra/dzien'
import { ILE_AUT, ileSpotkanych, najtrudniejszeAuto, ODZNAKI } from '../gra/odznaki'
import { czytajRekord } from '../gra/rekord'
import { czyReklamy } from '../gra/reklamy'
import { czyTest, czytajKod, ustawTest } from '../gra/sprzedaz'
import { czytajStatystyki } from '../gra/statystyki'
import { dostepneTryby, naCzas } from '../gra/tryby'
import { ileDni } from '../gra/udostepnij'
import type { Dokument } from './Dokumenty'
import { KodLicencji } from './KodLicencji'
import { KopiaPostepow } from './KopiaPostepow'
import { PanelTestowy } from './PanelTestowy'
import { WyborPaczki } from './WyborPaczki'

type Props = { onReset: () => void; onZrodla: () => void; onOferta: () => void; onDokument: (ktory: Dokument) => void; onCookies: () => void; onZmiana: () => void; onMenu: () => void }

export function Profil({ onReset, onZrodla, onOferta, onDokument, onCookies, onZmiana, onMenu }: Props) {
  const [paczka, setPaczka] = useState(PACZKI[0])
  const [monitor, setMonitor] = useState(czyMonitor)
  const pytanie = useRef<HTMLDialogElement>(null)
  const s = czytajStatystyki()
  const test = czyTest()
  const kod = test ? czytajKod() : null
  const trudne = najtrudniejszeAuto(s)
  const liczby = [
    ['Rozegrane gry', s.gry],
    ['Dobre odpowiedzi', s.odpowiedzi ? `${Math.round((100 * s.dobre) / s.odpowiedzi)}%` : '–'],
    ['Najdłuższa seria', ileDni(Math.max(s.najdluzszaSeria, czytajSerie(dzisiaj())))],
    ['Spotkane auta', `${ileSpotkanych(s)}/${ILE_AUT}`],
  ]
  const wynik = (id: string) => czytajRekord(id) || '–'

  return (
    <main className="panel mx-auto flex max-w-2xl flex-col gap-8 p-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <div>
        <button type="button" onClick={onMenu} className="-ml-3 min-h-11 cursor-pointer px-3 text-xl font-semibold text-przygaszony hover:text-tekst">
          ‹ Menu
        </button>
        <h1 className="mt-2 text-5xl leading-none sm:text-6xl tytul">Profil</h1>
      </div>

      <section>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
          {liczby.map(([nazwa, liczba]) => (
            <div key={nazwa} className="flex flex-col-reverse">
              <dt className="text-lg leading-tight text-przygaszony">{nazwa}</dt>
              <dd className="text-4xl leading-tight tytul tabular-nums">{liczba}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-xl leading-snug">
          {trudne ? (
            <>
              Najczęściej mylisz się przy: <strong className="font-bold text-akcent">{trudne.nazwa}</strong> ({trudne.ile}×)
            </>
          ) : (
            'Nie masz jeszcze żadnej pomyłki.'
          )}
        </p>
      </section>

      <section>
        <h2 className="text-3xl tytul">Najlepsze wyniki</h2>
        <div className="mt-3">
          <WyborPaczki wybrana={paczka} onWybor={setPaczka} />
        </div>
        <table className="mt-2 w-full text-xl tabular-nums">
          <thead className="text-lg text-przygaszony">
            <tr>
              <th className="py-1 text-left font-semibold">Kategoria</th>
              <th className="py-1 text-right font-semibold">Bez końca</th>
              <th className="py-1 text-right font-semibold">Na czas</th>
            </tr>
          </thead>
          <tbody>
            {dostepneTryby(paczka).map((tryb) => (
              <tr key={tryb.id} className="border-t border-powierzchnia">
                <th className="py-2 text-left font-semibold">{tryb.nazwa}</th>
                <td className="py-2 text-right text-2xl tytul">{wynik(tryb.id)}</td>
                <td className="py-2 text-right text-2xl tytul">{wynik(naCzas(tryb).id)}</td>
              </tr>
            ))}
            <tr className="border-t border-powierzchnia">
              <th className="py-2 text-left font-semibold">Wyścig dnia</th>
              <td colSpan={2} className="py-2 text-right text-2xl tytul">
                {czytajRekord('dzien') ? `${czytajRekord('dzien')}/${ILE_PAR}` : '–'}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="text-3xl tytul">
          Osiągnięcia{' '}
          <span className="text-przygaszony tabular-nums">
            {ODZNAKI.filter((o) => s.odznaki.includes(o.id)).length}/{ODZNAKI.length}
          </span>
        </h2>
        <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {ODZNAKI.map((o) => {
            const zdobyta = s.odznaki.includes(o.id)
            return (
              <li key={o.id} className={`flex items-center gap-4 px-4 py-3 ${zdobyta ? 'bg-powierzchnia' : 'text-przygaszony outline-2 -outline-offset-2 outline-powierzchnia'}`}>
                <span aria-hidden="true" className={`text-4xl ${zdobyta ? '' : 'opacity-40 grayscale'}`}>
                  {o.ikona}
                </span>
                <p className="flex-1 text-lg leading-tight">
                  <strong className="block text-2xl leading-tight tytul">{o.nazwa}</strong>
                  {o.opis}
                  <span className="sr-only">{zdobyta ? ' (zdobyte)' : ' (zablokowane)'}</span>
                </p>
                {!zdobyta && o.cel > 1 && (
                  <span className="shrink-0 text-lg tabular-nums">
                    {Math.min(o.ile(s), o.cel)}/{o.cel}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      {test && (
        <section>
          <h2 className="text-3xl tytul">Wersja gry</h2>
          {kod ? (
            <>
              <p className="mt-1 mb-4 text-xl leading-snug">Bez limitu. Tym kodem odblokujesz grę na innym urządzeniu:</p>
              <KodLicencji kod={kod} />
            </>
          ) : (
            <>
              <p className="mt-1 text-xl leading-snug">Darmowa</p>
              <button type="button" onClick={onOferta} className="przycisk przycisk-roz mt-3 min-h-14 w-[calc(100%-8px)] px-3 text-2xl tytul">
                Bez limitu albo mam kod
              </button>
            </>
          )}
        </section>
      )}

      <KopiaPostepow />

      <section>
        <h2 className="text-3xl tytul">Ustawienia</h2>
        <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-xl">
          <input
            type="checkbox"
            checked={monitor}
            onChange={(e) => {
              ustawMonitor(e.target.checked)
              setMonitor(e.target.checked)
            }}
            className="size-6 accent-akcent"
          />
          Efekt starego monitora (linie na tle)
        </label>
        {czyReklamy() && (
          <button type="button" onClick={onCookies} className="przycisk przycisk-ciemny mt-3 min-h-12 px-4 text-xl tytul">
            Cookies i reklamy
          </button>
        )}
        {import.meta.env.DEV && !test && (
          <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-3 text-xl">
            <input
              type="checkbox"
              checked={false}
              onChange={() => {
                ustawTest(true)
                onZmiana()
              }}
              className="size-6 accent-akcent"
            />
            Tryb testowy sprzedaży (widać tylko na Twoim komputerze)
          </label>
        )}
      </section>
      {test && <PanelTestowy onZmiana={onZmiana} />}

      {test && (
        <p className="-mb-6 flex flex-wrap justify-center gap-x-2">
          {(['regulamin', 'prywatnosc'] as const).map((d) => (
            <button key={d} type="button" onClick={() => onDokument(d)} className="min-h-12 cursor-pointer px-4 text-xl font-semibold text-przygaszony underline underline-offset-4 hover:text-tekst">
              {d === 'regulamin' ? 'Regulamin' : 'Prywatność'}
            </button>
          ))}
        </p>
      )}
      <button type="button" onClick={onZrodla} className="min-h-12 cursor-pointer self-center px-4 text-xl font-semibold text-przygaszony underline underline-offset-4 hover:text-tekst">
        Źródła zdjęć
      </button>
      <button
        type="button"
        onClick={() => pytanie.current?.showModal()}
        className="min-h-12 cursor-pointer self-center px-4 text-xl font-semibold text-zle hover:text-tekst"
      >
        Resetuj postępy
      </button>
      <dialog
        ref={pytanie}
        aria-labelledby="reset-tytul"
        className="m-auto w-[min(24rem,calc(100%-2.5rem))] bg-powierzchnia p-6 text-tekst backdrop:bg-black/70"
      >
        <h2 id="reset-tytul" className="text-3xl tytul">
          Skasować postępy?
        </h2>
        <p className="mt-2 text-xl leading-snug">
          Znikną statystyki, rekordy, osiągnięcia, seria dni, archiwum i garaż. Tego nie da się cofnąć. Dzisiejszy Wyścig dnia zostanie taki, jaki jest.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button type="button" autoFocus onClick={() => pytanie.current?.close()} className="przycisk przycisk-cyjan min-h-14 text-2xl tytul">
            Zostaw
          </button>
          <button
            type="button"
            onClick={() => {
              pytanie.current?.close()
              onReset()
            }}
            className="przycisk min-h-14 przycisk-czerwony text-2xl tytul"
          >
            Skasuj
          </button>
        </div>
      </dialog>
    </main>
  )
}
