import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/brygada-1918'
import '@fontsource-variable/albert-sans'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
