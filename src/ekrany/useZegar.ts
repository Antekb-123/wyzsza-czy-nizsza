import { useEffect, useState } from 'react'
import { teraz } from '../gra/czas'

/** Aktualny czas, odświeżany co sekundę. */
export function useZegar(): number {
  const [chwila, setChwila] = useState(teraz)
  useEffect(() => {
    const zegar = setInterval(() => setChwila(teraz()), 1000)
    return () => clearInterval(zegar)
  }, [])
  return chwila
}
