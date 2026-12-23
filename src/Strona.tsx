import { lazy, Suspense } from 'react'
import App from './App'

// Ukryte narzędzie dla autora gry. Ładuje się tylko pod adresem ?kadrowanie=1.
const Kadrowanie = lazy(() => import('./ekrany/Kadrowanie').then((m) => ({ default: m.Kadrowanie })))
const kadrowanie = new URLSearchParams(window.location.search).get('kadrowanie') === '1'

export default function Strona() {
  if (!kadrowanie) return <App />
  return (
    <Suspense>
      <Kadrowanie />
    </Suspense>
  )
}
