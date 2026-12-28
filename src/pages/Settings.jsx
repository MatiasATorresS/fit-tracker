import { useEffect, useRef, useState } from 'react'
import {
  CheckCircle2,
  Download,
  Info,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
  Vibrate,
  Volume2
} from 'lucide-react'
import Modal from '../components/Modal.jsx'
import { useApp } from '../context/AppContext.jsx'
import { dayKey } from '../lib/dates.js'
import { DEFAULT_LIMITS, DEFAULT_PREFERENCES, LIMIT_FIELDS, exportBackup, parseBackup } from '../lib/storage.js'

const MAX_BACKUP_BYTES = 5 * 1024 * 1024

function limitsToForm(limits) {
  return {
    dumbbell: String(limits.dumbbell).replace('.', ','),
    barbell: String(limits.barbell).replace('.', ','),
    kettlebell: String(limits.kettlebell).replace('.', ',')
  }
}

function parseFormNumber(value) {
  return Number(String(value).trim().replace(',', '.'))
}

function preferenceLabel(enabled) {
  return enabled ? 'Activado' : 'Desactivado'
}

export default function Settings() {
  const {
    data,
    sessions,
    activeSession,
    limits,
    preferences,
    updateLimits,
    updatePreferences,
    importData,
    resetData,
    notify
  } = useApp()
  const [form, setForm] = useState(() => limitsToForm(limits))
  const [formError, setFormError] = useState('')
  const [pendingImport, setPendingImport] = useState(null)
  const [resetOpen, setResetOpen] = useState(false)
  const [pendingFileName, setPendingFileName] = useState('')
  const [canInstall, setCanInstall] = useState(() => Boolean(window.__fitTrackerInstallPrompt))
  const [standalone, setStandalone] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true
  })
  const fileInputRef = useRef(null)

  useEffect(() => {
    function handleAvailable() {
      setCanInstall(true)
    }
    function handleInstalled() {
      setCanInstall(false)
      setStandalone(true)
    }
    window.addEventListener('fit-tracker-install-available', handleAvailable)
    window.addEventListener('appinstalled', handleInstalled)
    return () => {
      window.removeEventListener('fit-tracker-install-available', handleAvailable)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  function saveLimits(event) {
    event.preventDefault()
    const parsed = {}
    for (const { key, label } of LIMIT_FIELDS) {
      const value = parseFormNumber(form[key])
      if (!Number.isFinite(value) || value < 0.5 || value > 500) {
        setFormError(`${label}: introduce un número entre 0,5 y 500 kg.`)
        return
      }
      parsed[key] = value
    }
    setFormError('')
    updateLimits(parsed)
    setForm(limitsToForm(parsed))
    notify('Límites de equipo guardados. Se aplicarán en las próximas sesiones.', 'success')
  }

  function restoreDefaults() {
    setForm(limitsToForm(DEFAULT_LIMITS))
    setFormError('')
    notify('Límites por defecto cargados. Pulsa «Guardar límites» para aplicarlos.')
  }

  function handleExport() {
    try {
      const json = exportBackup(data)
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `fit-tracker-respaldo-${dayKey(new Date())}.json`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1500)
      notify(`Respaldo exportado con ${sessions.length} ${sessions.length === 1 ? 'sesión' : 'sesiones'}.`, 'success')
    } catch {
      notify('No se pudo generar el respaldo. Inténtalo de nuevo.', 'error')
    }
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > MAX_BACKUP_BYTES) {
      notify('El archivo es demasiado grande para ser un respaldo de Fit Tracker.', 'error')
      event.target.value = ''
      return
    }
    try {
      const text = await file.text()
      const result = parseBackup(text)
      if (!result.ok) {
        notify(result.error, 'error')
        event.target.value = ''
        return
      }
      setPendingFileName(file.name)
      setPendingImport(result.data)
    } catch {
      notify('No se pudo leer el archivo. Inténtalo de nuevo.', 'error')
      event.target.value = ''
    }
  }

  function confirmImport() {
    if (!pendingImport) return
    const count = pendingImport.sessions.length
    importData(pendingImport)
    setPendingImport(null)
    setPendingFileName('')
    if (fileInputRef.current) fileInputRef.current.value = ''
    notify(`Respaldo importado: ${count} ${count === 1 ? 'sesión restaurada' : 'sesiones restauradas'}.`, 'success')
  }

  function cancelImport() {
    setPendingImport(null)
    setPendingFileName('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function confirmReset() {
    resetData()
    setResetOpen(false)
    setForm(limitsToForm(DEFAULT_LIMITS))
    notify('Todos los datos se han borrado de este dispositivo.')
  }

  async function handleInstall() {
    const promptEvent = window.__fitTrackerInstallPrompt
    if (!promptEvent) return
    try {
      await promptEvent.prompt()
      const choice = await promptEvent.userChoice
      window.__fitTrackerInstallPrompt = null
      setCanInstall(false)
      notify(choice.outcome === 'accepted' ? 'Instalación iniciada. Busca Fit Tracker en tu pantalla de inicio.' : 'Sin problema: puedes instalarla cuando quieras desde el menú del navegador.')
    } catch {
      notify('No se pudo abrir el instalador. Usa el menú del navegador para añadirla a la pantalla de inicio.', 'error')
    }
  }

  const pendingCount = pendingImport?.sessions.length ?? 0

  return (
    <div className="page page--settings">
      <div className="page-heading">
        <p className="eyebrow">Configuración</p>
        <h1>Ajustes</h1>
        <p className="page-heading__sub">Tu equipo, tus datos y las preferencias de la app. Todo se guarda en este dispositivo.</p>
      </div>

      <section className="panel-card" aria-labelledby="datos-title">
        <div className="panel-card__head panel-card__head--start">
          <div>
            <p className="eyebrow">Copia de seguridad</p>
            <h2 id="datos-title">Tus datos</h2>
          </div>
        </div>
        <p className="panel-card__text">
          Exporta un archivo con todo tu historial, tu perfil, tus registros de peso, tus límites y tus preferencias. Guárdalo en tu nube o envíatelo a ti mismo: es la forma de no perder el progreso si cambias de celular o borras los datos del navegador.
        </p>
        <div className="settings-actions">
          <button type="button" className="btn btn--primary" onClick={handleExport}>
            <Download size={17} aria-hidden="true" />
            Exportar respaldo
          </button>
          <button type="button" className="btn btn--secondary" onClick={() => fileInputRef.current?.click()}>
            <Upload size={17} aria-hidden="true" />
            Importar respaldo
          </button>
          <input ref={fileInputRef} type="file" accept="application/json,.json" className="visually-hidden" onChange={handleFileChange} aria-label="Seleccionar archivo de respaldo" />
        </div>
        <p className="panel-card__note">
          {sessions.length} {sessions.length === 1 ? 'sesión guardada' : 'sesiones guardadas'} en este dispositivo. El respaldo no incluye una sesión en curso.
        </p>
      </section>

      <section className="panel-card" aria-labelledby="equipo-title">
        <div className="panel-card__head panel-card__head--start">
          <div>
            <p className="eyebrow">Sobrecarga progresiva</p>
            <h2 id="equipo-title">Límites de tu equipo</h2>
          </div>
        </div>
        <p className="panel-card__text">
          La app nunca te sugerirá superar estos valores. Por defecto usa tu set de hasta 15 kg: 7,5 kg por mancuerna y 15 kg en barra o kettlebell. Si consigues más discos o vas al gimnasio, actualízalos aquí.
        </p>
        <form className="limits-form" onSubmit={saveLimits} noValidate>
          {LIMIT_FIELDS.map(({ key, label, hint }) => (
            <label key={key} className="field">
              <span className="field__label">{label}</span>
              <div className="field__input-wrap">
                <input
                  type="text"
                  inputMode="decimal"
                  value={form[key]}
                  onChange={(event) => {
                    const next = event.target.value
                    if (/^[0-9.,]*$/.test(next)) setForm((prev) => ({ ...prev, [key]: next }))
                  }}
                  aria-describedby={`hint-${key}`}
                />
                <span className="field__suffix">kg</span>
              </div>
              <span className="field__hint" id={`hint-${key}`}>
                {hint}
              </span>
            </label>
          ))}
          {formError && (
            <p className="form-error" role="alert">
              {formError}
            </p>
          )}
          <div className="settings-actions">
            <button type="submit" className="btn btn--primary">
              Guardar límites
            </button>
            <button type="button" className="btn btn--ghost" onClick={restoreDefaults}>
              <RotateCcw size={16} aria-hidden="true" />
              Usar 7,5 / 15 / 15
            </button>
          </div>
          <p className="panel-card__note">Los cambios no modifican el historial ya registrado; solo afectan a las próximas recomendaciones y sesiones.</p>
        </form>
      </section>

      <section className="panel-card" aria-labelledby="preferencias-title">
        <div className="panel-card__head panel-card__head--start">
          <div>
            <p className="eyebrow">Temporizador de descanso</p>
            <h2 id="preferencias-title">Avisos</h2>
          </div>
        </div>
        <div className="switch-list">
          <div className="switch-row">
            <span className="switch-row__icon">
              <Volume2 size={19} aria-hidden="true" />
            </span>
            <div className="switch-row__text">
              <strong>Sonido al terminar el descanso</strong>
              <span>{preferenceLabel(preferences.sound)}</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.sound}
              aria-label="Sonido al terminar el descanso"
              className={`switch ${preferences.sound ? 'is-on' : ''}`}
              onClick={() => updatePreferences({ sound: !preferences.sound })}
            >
              <span />
            </button>
          </div>
          <div className="switch-row">
            <span className="switch-row__icon">
              <Vibrate size={19} aria-hidden="true" />
            </span>
            <div className="switch-row__text">
              <strong>Vibración al terminar el descanso</strong>
              <span>{preferenceLabel(preferences.vibration)}{preferences.vibration ? ' · si tu navegador lo permite' : ''}</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.vibration}
              aria-label="Vibración al terminar el descanso"
              className={`switch ${preferences.vibration ? 'is-on' : ''}`}
              onClick={() => updatePreferences({ vibration: !preferences.vibration })}
            >
              <span />
            </button>
          </div>
        </div>
        {(preferences.sound || preferences.vibration) && (
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => {
              updatePreferences({ ...DEFAULT_PREFERENCES })
              notify('Avisos restablecidos.')
            }}
          >
            Restablecer avisos
          </button>
        )}
      </section>

      <section className="panel-card" aria-labelledby="instalar-title">
        <div className="panel-card__head panel-card__head--start">
          <div>
            <p className="eyebrow">Aplicación instalable</p>
            <h2 id="instalar-title">Instalar en tu celular</h2>
          </div>
          {standalone && (
            <span className="pill pill--accent">
              <CheckCircle2 size={13} aria-hidden="true" />
              Instalada
            </span>
          )}
        </div>
        <p className="panel-card__text">
          Fit Tracker es una PWA: se instala desde el navegador, se abre a pantalla completa y funciona sin conexión. No necesita cuenta ni tienda de aplicaciones.
        </p>
        {canInstall && !standalone && (
          <button type="button" className="btn btn--primary" onClick={handleInstall}>
            <Smartphone size={17} aria-hidden="true" />
            Instalar Fit Tracker
          </button>
        )}
        <ul className="install-steps">
          <li>
            <strong>Android (Chrome)</strong>
            <span>Menú ⋮ → «Instalar aplicación» o «Añadir a pantalla de inicio».</span>
          </li>
          <li>
            <strong>iPhone (Safari)</strong>
            <span>Botón Compartir → «Añadir a pantalla de inicio».</span>
          </li>
        </ul>
      </section>

      <section className="panel-card" aria-labelledby="privacidad-title">
        <div className="panel-card__head panel-card__head--start">
          <div>
            <p className="eyebrow">Privacidad</p>
            <h2 id="privacidad-title">Tus datos son tuyos</h2>
          </div>
          <span className="panel-card__icon">
            <ShieldCheck size={20} aria-hidden="true" />
          </span>
        </div>
        <p className="panel-card__text">
          Fit Tracker no tiene cuentas, backend ni analítica. Tus entrenamientos se guardan en el almacenamiento local de este navegador y no se envían a ningún servidor. La única forma de compartirlos es que tú exportes el respaldo.
        </p>
        <p className="panel-card__note">
          <Info size={14} aria-hidden="true" /> Si borras los datos del navegador o desinstalas la app sin haber exportado antes, perderás el historial.
        </p>
      </section>

      <section className="panel-card panel-card--danger" aria-labelledby="zona-peligro-title">
        <div className="panel-card__head panel-card__head--start">
          <div>
            <p className="eyebrow">Zona peligrosa</p>
            <h2 id="zona-peligro-title">Borrar todos los datos</h2>
          </div>
        </div>
        <p className="panel-card__text">Elimina el historial, la sesión activa, tu perfil, tu registro de peso, los límites y las preferencias de este dispositivo. Exporta antes un respaldo si quieres conservarlos.</p>
        <button type="button" className="btn btn--danger-ghost" onClick={() => setResetOpen(true)}>
          <Trash2 size={17} aria-hidden="true" />
          Borrar todos mis datos
        </button>
      </section>

      <p className="settings-version">Fit Tracker · Versión 1.0.0 · Hecha para entrenar en casa</p>

      <Modal
        open={Boolean(pendingImport)}
        onClose={cancelImport}
        title="¿Importar este respaldo?"
        eyebrow={pendingFileName || 'Archivo de respaldo'}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={cancelImport}>
              Cancelar
            </button>
            <button type="button" className="btn btn--primary" onClick={confirmImport}>
              Importar y reemplazar
            </button>
          </>
        }
      >
        <p className="modal-text">
          El respaldo contiene <strong>{pendingCount} {pendingCount === 1 ? 'sesión' : 'sesiones'}</strong> y unos límites de {String(pendingImport?.limits.dumbbell ?? '').replace('.', ',')} /{' '}
          {String(pendingImport?.limits.barbell ?? '').replace('.', ',')} / {String(pendingImport?.limits.kettlebell ?? '').replace('.', ',')} kg.
        </p>
        <p className="modal-text">
          Al importarlo se reemplazarán todos los datos que tengas ahora en este dispositivo{activeSession ? ', incluida la sesión que tienes en curso' : ''}. Esta acción no se puede deshacer.
        </p>
      </Modal>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="¿Borrar todos tus datos?"
        eyebrow="Esta acción no se puede deshacer"
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setResetOpen(false)}>
              Cancelar
            </button>
            <button type="button" className="btn btn--danger" onClick={confirmReset}>
              Sí, borrar todo
            </button>
          </>
        }
      >
        <p className="modal-text">
          {sessions.length === 1 ? 'Se eliminará 1 sesión guardada' : `Se eliminarán ${sessions.length} sesiones guardadas`}
          {activeSession ? ' y la sesión en curso' : ''}, además de tus límites, preferencias, perfil y registro de peso. Si quieres conservar tu progreso, cancela y exporta primero un respaldo.
        </p>
      </Modal>
    </div>
  )
}
