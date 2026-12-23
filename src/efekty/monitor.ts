// Efekt starego monitora: cienkie, ciemne linie na tle. Gracz może go wyłączyć w profilu.
import { czytaj, zapisz } from '../gra/pamiec'

export const czyMonitor = () => czytaj('monitor') !== '0'

const pokaz = (wlaczony: boolean) => document.documentElement.classList.toggle('bez-monitora', !wlaczony)
pokaz(czyMonitor())

export function ustawMonitor(wlaczony: boolean) {
  zapisz('monitor', wlaczony ? '1' : '0')
  pokaz(wlaczony)
}
