import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { uruchomPomiar } from './gra/pomiar'
import Strona from './Strona.tsx'

uruchomPomiar()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Strona />
  </StrictMode>,
)
