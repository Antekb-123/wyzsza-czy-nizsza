import { useSyncExternalStore } from 'react'
import type { Zgoda } from '../gra/reklamy'
import { czyTest } from '../gra/sprzedaz'
import { T } from '../teksty'

// Boki mieszczą się obok najszerszego ekranu (garaż). Na niskich oknach, np. telefon w poziomie, reklam nie ma.
const BOKI = window.matchMedia('(min-width: 1280px) and (min-height: 720px)')
const DOL = window.matchMedia('(min-height: 480px)')

function useUklad(): 'boki' | 'dol' | 'brak' {
  return useSyncExternalStore(
    (zmiana) => {
      BOKI.addEventListener('change', zmiana)
      DOL.addEventListener('change', zmiana)
      return () => {
        BOKI.removeEventListener('change', zmiana)
        DOL.removeEventListener('change', zmiana)
      }
    },
    () => (BOKI.matches ? 'boki' : DOL.matches ? 'dol' : 'brak'),
  )
}

/**
 * Jedno miejsce na reklamę. Rozmiar jest zajęty od razu, więc nic nie skacze, gdy reklama się wczyta.
 * Prawdziwego dostawcę podłącza się tylko tutaj i tylko wtedy, gdy `zgoda` nie jest null.
 */
function Miejsce({ gdzie, zgoda }: { gdzie: 'lewa' | 'prawa' | 'dol'; zgoda: Zgoda | null }) {
  return (
    <aside aria-label={T.reklamy.reklama} className={`reklama reklama-${gdzie}`}>
      <p className="reklama-podpis">{T.reklamy.reklama}</p>
      <div className="reklama-pole">
        {czyTest() && <p>{zgoda === null ? T.reklamy.czekaNaDecyzje : zgoda.personalizowane ? T.reklamy.personalizowana : T.reklamy.bezPersonalizacji}</p>}
      </div>
    </aside>
  )
}

export function Reklamy({ zgoda }: { zgoda: Zgoda | null }) {
  const uklad = useUklad()
  if (uklad === 'brak') return null
  if (uklad === 'boki')
    return (
      <>
        <Miejsce gdzie="lewa" zgoda={zgoda} />
        <Miejsce gdzie="prawa" zgoda={zgoda} />
      </>
    )
  return (
    <>
      <div aria-hidden="true" className="reklama-zapas" />
      <Miejsce gdzie="dol" zgoda={zgoda} />
    </>
  )
}
