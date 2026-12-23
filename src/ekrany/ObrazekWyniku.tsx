import { useEffect, useRef, useState } from 'react'
import { type Format, FORMATY, narysujWynik } from '../efekty/obrazek'
import { numerWyscigu } from '../gra/kalendarz'
import { zdarzenie } from '../gra/pomiar'
import { oknoUdostepniania } from '../gra/udostepnij'
import type { Przejazd } from '../gra/zasady'
import { T } from '../teksty'

type Props = { data: string; przebieg: Przejazd[]; seria: number; onZamknij: () => void }

/** Podgląd obrazka z wynikiem, z zapisem do pliku i udostępnianiem. */
export function ObrazekWyniku({ data, przebieg, seria, onZamknij }: Props) {
  const okno = useRef<HTMLDialogElement>(null)
  const [format, setFormat] = useState<Format>('9:16')
  // Plik powstaje przed kliknięciem, bo telefon otwiera okno udostępniania tylko od razu po dotknięciu.
  const [gotowy, setGotowy] = useState<{ format: Format; plik: File; adres: string } | null>(null)
  const [blad, setBlad] = useState(false)
  useEffect(() => okno.current?.showModal(), [])

  useEffect(() => {
    let aktualny = true
    let adres = ''
    narysujWynik(format, { data, przebieg, seria }).then(
      (blob) => {
        if (!aktualny) return
        const plik = new File([blob], `wyscig-dnia-${numerWyscigu(data)}-${format.replace(':', 'x')}.png`, { type: 'image/png' })
        adres = URL.createObjectURL(blob)
        setGotowy({ format, plik, adres })
      },
      () => aktualny && setBlad(true),
    )
    return () => {
      aktualny = false
      if (adres) URL.revokeObjectURL(adres)
    }
  }, [format, data, przebieg, seria])

  const obraz = gotowy?.format === format ? gotowy : null
  const pliki = obraz && { files: [obraz.plik] }
  const mozna = pliki && 'canShare' in navigator && navigator.canShare(pliki)

  return (
    <dialog
      ref={okno}
      aria-labelledby="obrazek-tytul"
      onClose={onZamknij}
      onClick={(e) => e.target === e.currentTarget && okno.current?.close()}
      className="okno max-w-md!"
    >
      <div className="flex flex-col gap-3 p-4">
        <h2 id="obrazek-tytul" className="text-3xl leading-none tytul">
          {T.obrazekWyniku.obrazekZWynikiem}
        </h2>
        <div role="group" aria-label={T.obrazekWyniku.ksztaltObrazka} className="grid grid-cols-2 gap-2">
          {(Object.keys(FORMATY) as Format[]).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={f === format}
              onClick={() => setFormat(f)}
              className={`min-h-11 cursor-pointer text-lg leading-tight font-bold outline-2 -outline-offset-2 ${f === format ? 'bg-tekst text-tlo outline-tekst' : 'text-przygaszony outline-powierzchnia hover:text-tekst'}`}
            >
              {f} {FORMATY[f].opis}
            </button>
          ))}
        </div>
        <div className="grid h-[min(50dvh,30rem)] place-items-center">
          {obraz ? (
            <img src={obraz.adres} alt={T.obrazekWyniku.podgladObrazkaZWynikiem} className="max-h-full min-h-0 max-w-full" />
          ) : (
            <p className="text-lg text-przygaszony">{blad ? T.obrazekWyniku.nieUdaloSieNarysowac : T.obrazekWyniku.rysuje}</p>
          )}
        </div>
        {obraz && (
          <div className={`grid gap-2 ${mozna ? 'grid-cols-2' : ''}`}>
            <a href={obraz.adres} download={obraz.plik.name} onClick={() => zdarzenie('udostepnij', { co: 'zapis obrazka' })} className="przycisk min-h-14 text-2xl leading-none tytul">
              {T.obrazekWyniku.zapisz}
            </a>
            {mozna && (
              <button type="button" onClick={() => {
                  zdarzenie('udostepnij', { co: 'obrazek' })
                  oknoUdostepniania(pliki)
                }} className="przycisk przycisk-cyjan min-h-14 text-2xl leading-none tytul">
                {T.obrazekWyniku.udostepnij}
              </button>
            )}
          </div>
        )}
        <button type="button" onClick={() => okno.current?.close()} className="min-h-11 cursor-pointer text-lg text-przygaszony hover:text-tekst">
          {T.obrazekWyniku.zamknij}
        </button>
      </div>
    </dialog>
  )
}
