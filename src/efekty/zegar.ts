import { useEffect, useState } from 'react'

/** Bieżąca chwila, odświeżana dziesięć razy na sekundę, dopóki coś odlicza. */
export function useTeraz(biegnie: boolean): number {
  const [teraz, setTeraz] = useState(() => Date.now())
  useEffect(() => {
    if (!biegnie) return
    const zegar = setInterval(() => setTeraz(Date.now()), 100)
    return () => clearInterval(zegar)
  }, [biegnie])
  return teraz
}
