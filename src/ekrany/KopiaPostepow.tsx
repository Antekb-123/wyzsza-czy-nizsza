import { useRef, useState } from 'react'
import { odczytajKopie, pobierzKopie, wczytajKopie } from '../gra/kopia'

/** Zapis postępów do pliku i wczytanie ich z powrotem, np. na nowym telefonie. */
export function KopiaPostepow() {
  const plik = useRef<HTMLInputElement>(null)
  const okno = useRef<HTMLDialogElement>(null)
  const [kopia, setKopia] = useState<ReturnType<typeof odczytajKopie>>(null)
  const [zly, setZly] = useState(false)

  return (
    <section>
      <h2 className="text-3xl tytul">Przenieś postępy</h2>
      <p className="mt-1 text-lg leading-snug text-przygaszony">
        Postępy są tylko w tej przeglądarce. Zapisz je do pliku, a potem wczytaj na innym urządzeniu. W pliku jest też Twój kod, jeśli go masz, więc nie wysyłaj go obcym.
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={pobierzKopie} className="przycisk przycisk-ciemny min-h-14 px-3 text-2xl tytul">
          Zapisz do pliku
        </button>
        <button type="button" onClick={() => plik.current?.click()} className="przycisk przycisk-ciemny min-h-14 px-3 text-2xl tytul">
          Wczytaj z pliku
        </button>
      </div>
      <input
        ref={plik}
        type="file"
        accept=".json,application/json"
        aria-label="Plik z postępami"
        className="hidden"
        onChange={async (e) => {
          const wybrany = e.target.files?.[0]
          e.target.value = '' // ten sam plik można wybrać drugi raz
          if (!wybrany) return
          const nowa = wybrany.size < 5_000_000 ? odczytajKopie(await wybrany.text().catch(() => '')) : null
          setKopia(nowa)
          setZly(!nowa)
          if (nowa) okno.current?.showModal()
        }}
      />
      {zly && (
        <p role="alert" className="mt-2 text-lg leading-snug text-zle">
          To nie jest plik z postępami z tej gry albo jest uszkodzony. Nic się nie zmieniło.
        </p>
      )}
      <dialog ref={okno} aria-labelledby="kopia-tytul" className="okno max-w-md! p-5">
        <h2 id="kopia-tytul" className="text-3xl leading-none tytul">
          Wczytać postępy?
        </h2>
        <p className="mt-3 text-xl leading-snug">
          Kopia jest z dnia {kopia?.data.split('-').reverse().join('.')}. Zastąpi rekordy, statystyki, osiągnięcia, archiwum i garaż na tym urządzeniu. Tego nie da się cofnąć.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button type="button" autoFocus onClick={() => okno.current?.close()} className="przycisk przycisk-cyjan min-h-14 text-2xl tytul">
            Anuluj
          </button>
          <button
            type="button"
            onClick={() => {
              if (!kopia) return
              wczytajKopie(kopia)
              window.location.reload() // dźwięk i tło czytają ustawienia tylko na starcie
            }}
            className="przycisk przycisk-czerwony min-h-14 text-2xl tytul"
          >
            Wczytaj
          </button>
        </div>
      </dialog>
    </section>
  )
}
