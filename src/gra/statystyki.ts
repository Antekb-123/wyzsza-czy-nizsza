// Liczniki z wszystkich gier, zapisywane w przeglądarce.
import { teraz } from './czas'
import { czytajJson, zapisz } from './pamiec'
import type { Gra } from './zasady'

export type Statystyki = {
  gry: number
  odpowiedzi: number
  dobre: number
  pomylki: Record<string, number> // id auta → ile razy gracz się przy nim pomylił
  widziane: string[] // id aut, które gracz już spotkał
  najdluzszaSeria: number // dni z rzędu w wyzwaniu dnia
  bezJokera: number // najwięcej punktów przed użyciem pierwszego jokera
  gryNaZero: number
  gryNocne: number
  odznaki: string[] // id zdobytych osiągnięć, raz zdobyte zostają
}

const PUSTE: Statystyki = {
  gry: 0,
  odpowiedzi: 0,
  dobre: 0,
  pomylki: {},
  widziane: [],
  najdluzszaSeria: 0,
  bezJokera: 0,
  gryNaZero: 0,
  gryNocne: 0,
  odznaki: [],
}

export const czytajStatystyki = (): Statystyki => ({ ...PUSTE, ...czytajJson<Partial<Statystyki>>('statystyki') })

export function zmienStatystyki(zmiana: (s: Statystyki) => Partial<Statystyki>) {
  const s = czytajStatystyki()
  zapisz('statystyki', JSON.stringify({ ...s, ...zmiana(s) }))
}

export const zanotujAuta = (id: string[]) =>
  zmienStatystyki((s) => ({ widziane: [...new Set([...s.widziane, ...id])] }))

/** Pomyłka idzie na konto prawego auta, bo to jego wartość się zgaduje. */
export const zanotujOdpowiedz = (prawe: string, dobrze: boolean) =>
  zmienStatystyki((s) => ({
    odpowiedzi: s.odpowiedzi + 1,
    dobre: s.dobre + (dobrze ? 1 : 0),
    pomylki: dobrze ? s.pomylki : { ...s.pomylki, [prawe]: (s.pomylki[prawe] ?? 0) + 1 },
  }))

export const zanotujGre = ({ punkty, bezJokera }: Pick<Gra, 'punkty' | 'bezJokera'>) =>
  zmienStatystyki((s) => ({
    gry: s.gry + 1,
    bezJokera: Math.max(s.bezJokera, bezJokera),
    gryNaZero: s.gryNaZero + (punkty === 0 ? 1 : 0),
    gryNocne: s.gryNocne + (new Date(teraz()).getHours() < 4 ? 1 : 0),
  }))
