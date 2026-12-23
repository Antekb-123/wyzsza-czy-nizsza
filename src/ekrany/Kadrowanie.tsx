import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { AUTA } from '../dane/paczki'
import { czytaj, zapisz } from '../gra/pamiec'
import type { Auto, Kadr as KadrAuta } from '../gra/typy'
import { Kadr } from './Kadr'

const FILTRY = {
  wszystkie: { nazwa: 'Wszystkie', pasuje: () => true },
  niepewne: { nazwa: 'Niepewne kadry', pasuje: (a: Auto) => !!a.kadr?.niepewny },
  wymiana: { nazwa: 'Zdjęcia do wymiany', pasuje: (a: Auto) => !!a.zdjecie?.do_wymiany },
}
type Filtr = keyof typeof FILTRY

const POCZATKOWY: KadrAuta = { x: 50, y: 50, zoom: 1 }
const zaokraglij = (n: number, miejsca: number) => Number(n.toFixed(miejsca))
const ogranicz = (n: number, a: number, b: number) => Math.min(Math.max(n, Math.min(a, b)), Math.max(a, b))

const bez = (kadry: Record<string, KadrAuta>, id: string) => Object.fromEntries(Object.entries(kadry).filter(([klucz]) => klucz !== id))

/** Pilnuje, żeby zdjęcie nie wyjechało z ramki 16:9, i zaokrągla liczby. */
function popraw({ x, y, zoom }: KadrAuta, proporcje: number): KadrAuta {
  const z = ogranicz(zoom, 0.4, 4)
  const polX = 50 / z
  const polY = (polX * proporcje * 9) / 16
  return {
    x: zaokraglij(ogranicz(x, polX, 100 - polX), 1),
    y: zaokraglij(ogranicz(y, polY, 100 - polY), 1),
    zoom: zaokraglij(z, 2),
  }
}

/** Ukryte narzędzie do ustawiania zdjęć: ?kadrowanie=1. Na komputerze z grą zapisuje prosto do plików z danymi. */
export function Kadrowanie() {
  const [filtr, setFiltr] = useState<Filtr>('wszystkie')
  const [szukane, setSzukane] = useState('')
  const [id, setId] = useState(() => czytaj('kadr-auto') ?? AUTA[0].id)
  // Zapisane w tej sesji. Pliki z danymi zmieniają się od razu, ale strona nie musi się wtedy przeładowywać.
  const [zapisane, setZapisane] = useState<Record<string, KadrAuta>>({})
  const [robocze, setRobocze] = useState<Record<string, KadrAuta>>({})
  const [komunikat, setKomunikat] = useState('')
  const [zPliku, setZPliku] = useState(1.5)
  const ramka = useRef<HTMLDivElement>(null)

  const lista = useMemo(() => {
    const slowo = szukane.trim().toLowerCase()
    return AUTA.filter((a) => a.zdjecie && FILTRY[filtr].pasuje(a) && `${a.marka} ${a.model}`.toLowerCase().includes(slowo))
  }, [filtr, szukane])
  const auto = lista.find((a) => a.id === id) ?? lista[0]
  const nr = auto ? lista.indexOf(auto) : -1
  const proporcje = auto?.zdjecie?.proporcje ?? zPliku
  const zapisany = auto && (zapisane[auto.id] ?? auto.kadr ?? POCZATKOWY)
  const kadr = auto && (robocze[auto.id] ?? zapisany)

  const idz = (krok: number) => {
    const nastepne = lista[(nr + krok + lista.length) % lista.length]
    if (!nastepne) return
    setId(nastepne.id)
    zapisz('kadr-auto', nastepne.id)
    setKomunikat('')
  }
  const zmien = (nowy: (k: KadrAuta) => KadrAuta) => {
    if (!auto) return
    setRobocze((r) => ({ ...r, [auto.id]: popraw(nowy(r[auto.id] ?? zapisany!), proporcje) }))
    setKomunikat('')
  }
  const przybliz = (razy: number) => zmien((k) => ({ ...k, zoom: k.zoom * razy }))

  // React nie pozwala zatrzymać przewijania strony w onWheel, dlatego kółko podpinamy sami.
  const kolko = useRef(przybliz)
  useEffect(() => {
    kolko.current = przybliz
  })
  const jestAuto = !!auto
  useEffect(() => {
    const el = ramka.current
    const obsluz = (e: WheelEvent) => {
      e.preventDefault()
      kolko.current(Math.exp(-ogranicz(e.deltaY, -100, 100) * 0.0015))
    }
    el?.addEventListener('wheel', obsluz, { passive: false })
    return () => el?.removeEventListener('wheel', obsluz)
  }, [jestAuto])

  const przeciagnij = (dx: number, dy: number) => {
    const szerokosc = ramka.current!.clientWidth
    zmien((k) => ({
      ...k,
      x: k.x - (dx / (szerokosc * k.zoom)) * 100,
      y: k.y - ((dy * proporcje) / (szerokosc * k.zoom)) * 100,
    }))
  }

  const zapiszKadr = async () => {
    if (!auto || !kadr) return
    const czysty = { x: kadr.x, y: kadr.y, zoom: kadr.zoom } // zapis ręczny = kadr już pewny
    if (import.meta.env.DEV) {
      try {
        const odp = await fetch('/__kadr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: auto.id, kadr: czysty }),
        })
        if (!odp.ok) throw new Error(await odp.text())
      } catch (e) {
        setKomunikat(`Nie udało się zapisać: ${e instanceof Error ? e.message : e}`)
        return
      }
    }
    setZapisane((z) => ({ ...z, [auto.id]: czysty }))
    setRobocze((r) => bez(r, auto.id))
    setKomunikat(import.meta.env.DEV ? 'Zapisane w pliku z danymi.' : 'Dodane do listy na dole.')
  }

  const klawisz = useRef<(e: KeyboardEvent) => void>(() => {})
  useEffect(() => {
    klawisz.current = (e) => {
      if (e.target instanceof HTMLInputElement) return
      if (e.key === 'ArrowRight') idz(1)
      if (e.key === 'ArrowLeft') idz(-1)
      if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) void zapiszKadr()
    }
  })
  useEffect(() => {
    const obsluz = (e: KeyboardEvent) => klawisz.current(e)
    window.addEventListener('keydown', obsluz)
    return () => window.removeEventListener('keydown', obsluz)
  }, [])

  const json = JSON.stringify(zapisane, null, 2)
  const maly = 'przycisk przycisk-ciemny min-h-11 px-4 text-lg'
  const zmieniony = !!auto && !!robocze[auto.id]

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="tytul mr-auto text-4xl">Kadrowanie zdjęć</h1>
        {(Object.keys(FILTRY) as Filtr[]).map((f) => (
          <button key={f} type="button" aria-pressed={f === filtr} onClick={() => setFiltr(f)} className={`${maly} ${f === filtr ? 'outline-2 outline-akcent' : ''}`}>
            {FILTRY[f].nazwa} ({AUTA.filter((a) => a.zdjecie && FILTRY[f].pasuje(a)).length})
          </button>
        ))}
        <input
          type="search"
          value={szukane}
          onChange={(e) => setSzukane(e.target.value)}
          placeholder="Szukaj auta"
          aria-label="Szukaj auta"
          className="min-h-11 w-40 rounded-xl bg-powierzchnia px-3 text-lg"
        />
      </div>

      {!auto || !kadr || !auto.zdjecie ? (
        <p className="py-10 text-center text-2xl">Nie ma takiego auta.</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => idz(-1)} className={maly}>
              ← Poprzednie
            </button>
            <button type="button" onClick={() => idz(1)} className={maly}>
              Następne →
            </button>
            <p className="text-xl">
              <strong>
                {auto.marka} {auto.model}
              </strong>{' '}
              <span className="text-przygaszony">
                {nr + 1} z {lista.length}
              </span>
              {auto.kadr?.niepewny && !zapisane[auto.id] && <span className="ml-2 text-akcent">niepewny kadr</span>}
              {auto.zdjecie.do_wymiany && <span className="ml-2 text-zle">do wymiany: {auto.zdjecie.do_wymiany}</span>}
            </p>
          </div>

          <div className="grid items-start gap-4 md:grid-cols-[2fr_1fr]">
            <div>
              <div
                ref={ramka}
                onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
                onPointerMove={(e) => e.buttons === 1 && przeciagnij(e.movementX, e.movementY)}
                className="relative aspect-video cursor-grab touch-none overflow-hidden rounded-2xl bg-powierzchnia select-none active:cursor-grabbing"
              >
                <Kadr key={auto.id} zdjecie={auto.zdjecie} kadr={kadr} />
                {/* Celownik pomaga ustawić auto na środku. */}
                <div className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-white/30" />
                <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-white/30" />
              </div>
              {!auto.zdjecie.proporcje && (
                <img
                  hidden
                  alt=""
                  src={`${import.meta.env.BASE_URL}auta/${auto.zdjecie.plik}`}
                  onLoad={(e) => setZPliku(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
                />
              )}
              <p className="mt-2 text-przygaszony">Przeciągnij zdjęcie myszką, kółkiem przybliż. Strzałki ← → zmieniają auto, Enter zapisuje.</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button type="button" aria-label="Oddal" onClick={() => przybliz(1 / 1.05)} className={maly}>
                  −
                </button>
                <button type="button" aria-label="Przybliż" onClick={() => przybliz(1.05)} className={maly}>
                  +
                </button>
                <button type="button" disabled={!zmieniony} onClick={() => setRobocze((r) => bez(r, auto.id))} className={maly}>
                  Cofnij zmiany
                </button>
                <button type="button" onClick={() => void zapiszKadr()} className="przycisk min-h-11 px-6 text-xl font-bold">
                  Zapisz
                </button>
                <p role="status" className={`text-lg ${komunikat.startsWith('Nie') ? 'text-zle' : 'text-dobrze'}`}>
                  {komunikat}
                </p>
              </div>
              <p className="mt-3 text-przygaszony tabular-nums">
                x: {kadr.x}% · y: {kadr.y}% · zoom: {kadr.zoom}
              </p>
            </div>
            <div className="flex flex-col gap-3">
              {[
                ['Na telefonie', 2.2],
                ['Na komputerze', 1.71],
              ].map(([nazwa, ksztalt]) => (
                <figure key={nazwa}>
                  <figcaption className="mb-1 text-przygaszony">{nazwa}</figcaption>
                  <div className="karta-foto rounded-xl" style={{ aspectRatio: ksztalt, '--karta': '#1a1e26' } as CSSProperties}>
                    <Kadr key={auto.id} zdjecie={auto.zdjecie!} kadr={kadr} />
                  </div>
                </figure>
              ))}
            </div>
          </div>
        </>
      )}

      {!import.meta.env.DEV && Object.keys(zapisane).length > 0 && (
        <section>
          <h2 className="tytul text-2xl">Zapisane kadry: skopiuj przed zamknięciem strony</h2>
          <textarea readOnly value={json} rows={8} aria-label="Kadry w formacie JSON" className="mt-2 w-full rounded-xl bg-powierzchnia p-3 font-mono text-sm" />
          <button type="button" onClick={() => void navigator.clipboard.writeText(json).then(() => setKomunikat('Skopiowane.'))} className={maly}>
            Kopiuj JSON
          </button>
        </section>
      )}
    </main>
  )
}
