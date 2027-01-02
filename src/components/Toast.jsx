import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

export default function Toast() {
  const { toast, dismissToast } = useApp()
  if (!toast) return null
  const Icon = toast.tone === 'success' ? CheckCircle2 : toast.tone === 'error' ? TriangleAlert : Info
  return (
    <div className={`toast toast--${toast.tone || 'default'}`} role="status" aria-live="polite">
      <Icon size={18} aria-hidden="true" />
      <span>{toast.message}</span>
      {toast.action && (
        <button
          type="button"
          className="toast__action"
          onClick={() => {
            dismissToast()
            toast.action.onClick()
          }}
        >
          {toast.action.label}
        </button>
      )}
      <button type="button" className="toast__close" onClick={dismissToast} aria-label="Cerrar aviso">
        <X size={16} />
      </button>
    </div>
  )
}
