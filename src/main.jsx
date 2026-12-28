import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App.jsx'
import './styles.css'

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  window.__fitTrackerInstallPrompt = event
  window.dispatchEvent(new Event('fit-tracker-install-available'))
})

registerSW({ immediate: true })

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
