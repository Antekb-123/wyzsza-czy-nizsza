import { useRef, useState } from 'react'
import { PACZKI } from '../dane/paczki'
import ustawienia from '../dane/sprzedaz.json'
import { CENA, czyTest, czytajKod, GRY_DZIENNIE, ileGier, kupTestowo } from '../gra/sprzedaz'
import { Maskotka } from '../swiat/Maskotka'
import type { Dokument } from './Dokumenty'
import { FormularzKodu } from './FormularzKodu'
import { Naglowek } from './Naglowek'
import { PanelTestowy } from './PanelTestowy'
import { T } from '../teksty'

const POROWNANIE: [co: string, darmowa: string, pelna: string][] = [
  [T.ekranOferty.wyscigDnia, T.wspolne.tak, T.wspolne.tak],
  [T.ekranOferty.mojGarazIOsiagniecia, T.wspolne.tak, T.wspolne.tak],
  [T.ekranOferty.graBezKoncaI, T.ekranOferty.dziennie(ileGier(GRY_DZIENNIE)), T.ekranOferty.bezLimitu],
  [T.ekranOferty.paczkiAut, `${ustawienia.darmowePaczki.length} z ${PACZKI.length}`, `wszystkie ${PACZKI.length}`],
  [T.ekranOferty.archiwumWyscigow, T.wspolne.nie, T.ekranOferty.cale],
  [T.ekranOferty.reklamy, T.ekranOferty.sa, T.ekranOferty.nieMa],
]

type Props = { powrot: string; onPowrot: () => void; onOdblokowane: (zakup: boolean) => void; onDokument: (ktory: Dokument) => void; onZmiana: () => void }

export function EkranOferty({ powrot, onPowrot, onOdblokowane, onDokument, onZmiana }: Props) {
  const okno = useRef<HTMLDialogElement>(null)
  const [nieudana, setNieudana] = useState(false)
  const maKod = czytajKod() !== null

  return (
    <main className="panel relative mx-auto flex max-w-xl flex-col gap-6 p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <Naglowek tytul={T.ekranOferty.bezLimitu2} powrot={powrot} onPowrot={onPowrot}>
        <p className="mt-2 text-xl leading-snug">{T.ekranOferty.placiszRazIGrasz}</p>
      </Naglowek>

      <table className="w-full text-lg leading-tight">
        <thead>
          <tr className="align-bottom">
            <th className="pb-2 text-left font-semibold">
              <span className="sr-only">{T.ekranOferty.coJestWGrze}</span>
            </th>
            <th className="w-[27%] px-1 pb-2 text-xl leading-none tytul text-przygaszony">{T.ekranOferty.darmowa}</th>
            <th className="w-[27%] bg-powierzchnia px-1 pt-2 pb-2 text-xl leading-none tytul text-akcent">{T.ekranOferty.bezLimitu2}</th>
          </tr>
        </thead>
        <tbody>
          {POROWNANIE.map(([co, darmowa, pelna]) => (
            <tr key={co} className="border-t border-powierzchnia">
              <th className="py-2.5 pr-2 text-left font-semibold">{co}</th>
              <td className="px-1 py-2.5 text-center text-przygaszony">{darmowa}</td>
              <td className="bg-powierzchnia px-1 py-2.5 text-center font-bold">{pelna}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {maKod ? (
        <p className="ramka-led mx-1 px-4 py-3 text-xl leading-snug">{T.ekranOferty.maszJuzWersjeBez}</p>
      ) : (
        <>
          <div>
            <button
              type="button"
              disabled={!czyTest()}
              onClick={() => {
                setNieudana(false)
                okno.current?.showModal()
              }}
              className="przycisk min-h-20 w-[calc(100%-8px)] flex-col px-4"
            >
              <span className="text-3xl leading-none tytul">{T.ekranOferty.kupZa} {CENA}</span>
              <span className="text-lg leading-tight font-semibold">{czyTest() ? T.ekranOferty.testNicNieZaplacisz : T.ekranOferty.sprzedazJeszczeNieDziala}</span>
            </button>
            {nieudana && (
              <p role="alert" className="mt-3 text-xl leading-snug text-zle">
                {T.ekranOferty.platnoscSieNieUdala}
              </p>
            )}
            <p className="mt-3 text-center text-lg leading-snug text-przygaszony">
              <button type="button" onClick={() => onDokument('regulamin')} className="min-h-11 cursor-pointer underline underline-offset-4 hover:text-tekst">
                {T.ekranOferty.regulamin}
              </button>{' '}
              ·{' '}
              <button type="button" onClick={() => onDokument('prywatnosc')} className="min-h-11 cursor-pointer underline underline-offset-4 hover:text-tekst">
                {T.ekranOferty.prywatnosc}
              </button>
            </p>
          </div>
          <section aria-labelledby="mam-kod">
            <h2 id="mam-kod" className="text-3xl tytul">
              {T.ekranOferty.mamJuzKod}
            </h2>
            <p className="mt-1 text-lg leading-snug text-przygaszony">{T.ekranOferty.tenSamKodOdblokuje}</p>
            <FormularzKodu onOdblokowane={() => onOdblokowane(false)} />
          </section>
        </>
      )}
      {czyTest() && <PanelTestowy onZmiana={onZmiana} />}

      <dialog ref={okno} aria-labelledby="platnosc" className="okno max-w-md! p-5">
        <h2 id="platnosc" className="text-3xl leading-none tytul">
          {T.ekranOferty.platnoscTestowa}
        </h2>
        <p className="mt-3 text-xl leading-snug">
          {T.ekranOferty.tutajOtworzySieKiedys}
        </p>
        <p className="mt-3 flex justify-between text-xl">
          {T.ekranOferty.bezLimituJednorazowo} <strong className="text-2xl leading-none tytul text-akcent">{CENA}</strong>
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => {
              kupTestowo()
              okno.current?.close()
              onOdblokowane(true)
            }}
            className="przycisk min-h-14 px-3 text-2xl tytul"
          >
            {T.ekranOferty.udajUdanaPlatnosc}
          </button>
          <button
            type="button"
            onClick={() => {
              okno.current?.close()
              setNieudana(true)
            }}
            className="przycisk przycisk-ciemny min-h-12 px-3 text-xl tytul"
          >
            {T.ekranOferty.udajNieudanaPlatnosc}
          </button>
          <button type="button" onClick={() => okno.current?.close()} className="min-h-12 cursor-pointer text-xl font-semibold text-przygaszony hover:text-tekst">
            {T.ekranOferty.anuluj}
          </button>
        </div>
      </dialog>
      <Maskotka mina="czeka" />
    </main>
  )
}
