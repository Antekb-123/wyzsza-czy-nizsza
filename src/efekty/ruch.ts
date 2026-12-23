import { flushSync } from 'react-dom'

/** Czy użytkownik poprosił w systemie o ograniczenie animacji. */
export const malyRuch = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Wykonuje zmianę ekranu z płynnym przejściem. Przeglądarka sama przesuwa kartę
 * ze starego miejsca na nowe. Starsze przeglądarki zmieniają ekran bez animacji.
 * Obietnica spełnia się, gdy karta skończy wjeżdżać.
 */
export async function zPrzejsciem(zmiana: () => void): Promise<void> {
  if (!document.startViewTransition || malyRuch()) return zmiana()
  const przejscie = document.startViewTransition(() => flushSync(zmiana))
  przejscie.ready.catch(() => {}) // np. karta w tle: zmiana i tak się wykona, tylko bez animacji
  await przejscie.finished.catch(() => {})
}
