import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { BarChart3, BookOpen, Dumbbell, Home, Settings, TriangleAlert, X } from 'lucide-react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { useApp } from '../context/AppContext.jsx'

const NAV_ITEMS = [
  { to: '/', label: 'Inicio', icon: Home, end: true },
  { to: '/rutinas', label: 'Rutinas', icon: Dumbbell },
  { to: '/biblioteca', label: 'Biblioteca', icon: BookOpen },
  { to: '/progreso', label: 'Progreso', icon: BarChart3 }
]

export default function AppLayout() {
  const location = useLocation()
  const { storageError } = useApp()
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker
  } = useRegisterSW()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname])

  return (
    <div className="app-shell">
      {storageError && (
        <div className="storage-banner" role="alert">
          <TriangleAlert size={16} aria-hidden="true" />
          <span>No se pudo guardar en este dispositivo. Revisa el espacio disponible o el modo privado.</span>
        </div>
      )}
      {needRefresh && (
        <div className="update-banner" role="status">
          <span>Hay una versión nueva de Fit Tracker.</span>
          <button type="button" className="update-banner__action" onClick={() => updateServiceWorker(true)}>
            Actualizar
          </button>
          <button
            type="button"
            className="update-banner__close"
            onClick={() => setNeedRefresh(false)}
            aria-label="Recordar más tarde"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
      <header className="app-header">
        <Link to="/" className="brand" aria-label="Fit Tracker, ir a inicio">
          <span className="brand__mark" aria-hidden="true">
            <Dumbbell size={18} strokeWidth={2.6} />
          </span>
          <span className="brand__text">
            Fit<strong>Tracker</strong>
          </span>
        </Link>
        <Link
          to="/ajustes"
          className={`icon-button ${location.pathname === '/ajustes' ? 'is-active' : ''}`}
          aria-label="Ajustes y respaldo de datos"
        >
          <Settings size={20} />
        </Link>
      </header>

      <main className="app-main">
        <Outlet />
      </main>

      <nav className="bottom-nav" aria-label="Navegación principal">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `bottom-nav__item ${isActive ? 'is-active' : ''}`}>
            <Icon size={21} strokeWidth={2.1} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
