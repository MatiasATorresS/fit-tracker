import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  window.__fitTrackerInstallPrompt = event
  window.dispatchEvent(new Event('fit-tracker-install-available'))
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
