import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Strona from './Strona.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Strona />
  </StrictMode>,
)
