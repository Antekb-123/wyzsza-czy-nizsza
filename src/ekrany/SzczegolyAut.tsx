import { useEffect, useRef, useState } from 'react'
import { KATEGORIE, type Kategoria } from '../gra/kategorie'
import type { Auto } from '../gra/typy'
import { opisWersji } from '../gra/wersja'
import { wartosc } from '../gra/zasady'
import { IkonaKategorii } from './IkonaKategorii'
import { ZglosBlad } from './ZglosBlad'
import { Kadr } from './Kadr'
import { T } from '../teksty'

/** Zdjęcie i wszystkie znane dane auta. `pytanie` = kategoria, która ma być wyróżniona. */
function DaneAuta({ auto, pytanie }: { auto: Auto; pytanie?: Kategoria }) {
  const [brakPliku, setBrakPliku] = useState(false)
  const zdjecie = brakPliku ? null : auto.zdjecie
  return (
    <article>
      {zdjecie && (
        <div className="relative aspect-video overflow-hidden bg-powierzchnia">
          <Kadr zdjecie={zdjecie} kadr={auto.kadr} onBlad={() => setBrakPliku(true)} />
        </div>
      )}
      {zdjecie?.zrodlo === 'commons' && (
        <a href={zdjecie.link} target="_blank" rel="noreferrer" className="flex pt-1 text-xs text-przygaszony hover:underline">
          <span className="truncate">
            {T.szczegolyAut.fot} {zdjecie.autor}
          </span>
          <span className="shrink-0 whitespace-pre">, {zdjecie.licencja}</span>
        </a>
      )}
      <h3 className="mt-2 text-3xl leading-none tytul">
        {auto.marka} {auto.model}
      </h3>
      <p className="mt-1 text-lg leading-tight text-przygaszony">{opisWersji(auto.wersja)}</p>
      <dl className="mt-2">
        {KATEGORIE.map((k) => {
          const w = wartosc(auto, k.id)
          return (
            <div key={k.id} className={`flex items-center gap-2 border-t border-powierzchnia px-1 py-1 text-lg ${k === pytanie ? 'bg-powierzchnia' : ''}`}>
              <dt className="flex flex-1 items-center gap-2 leading-tight">
                <span style={{ color: k.kolor }}>
                  <IkonaKategorii kategoria={k} className="size-4" />
                </span>
                {k.nazwa}
              </dt>
              <dd className="shrink-0 text-2xl leading-tight tytul">{w === null ? <span className="text-przygaszony">{T.szczegolyAut.brakDanych}</span> : `${k.formatuj(w)} ${k.jednostka}`}</dd>
            </div>
          )
        })}
      </dl>
      {auto.cena_zrodlo && wartosc(auto, 'cena') !== null && <p className="mt-1 text-sm leading-tight text-przygaszony">{T.szczegolyAut.cena} {auto.cena_zrodlo}</p>}
      {auto.ciekawostka && <p className="mt-2 text-lg leading-snug">💡 {auto.ciekawostka}</p>}
      <ZglosBlad auto={auto} pytanie={pytanie?.id} />
    </article>
  )
}

/** Okno z danymi jednego auta (garaż) albo obu aut z pary (dziennik wyścigu). */
export function SzczegolyAut({ auta, pytanie, onZamknij }: { auta: Auto[]; pytanie?: Kategoria; onZamknij: () => void }) {
  const okno = useRef<HTMLDialogElement>(null)
  useEffect(() => okno.current?.showModal(), [])
  return (
    <dialog
      ref={okno}
      aria-label={auta.map((a) => `${a.marka} ${a.model}`).join(` ${T.wspolne.i} `)}
      onClose={onZamknij}
      onClick={(e) => e.target === e.currentTarget && okno.current?.close()}
      className={`okno ${auta.length === 1 ? 'max-w-md!' : ''}`}
    >
      <div className="p-4 sm:p-5">
        <div className={`grid gap-7 ${auta.length > 1 ? 'sm:grid-cols-2' : ''}`}>
          {auta.map((auto) => (
            <DaneAuta key={auto.id} auto={auto} pytanie={pytanie} />
          ))}
        </div>
        <div className="sticky bottom-0 -mx-4 mt-4 -mb-4 bg-[#0f0b26] p-3 sm:-mx-5 sm:-mb-5">
          <button type="button" autoFocus onClick={() => okno.current?.close()} className="przycisk przycisk-ciemny min-h-12 w-[calc(100%-8px)] text-2xl tytul">
            {T.szczegolyAut.zamknij}
          </button>
        </div>
      </div>
    </dialog>
  )
}
