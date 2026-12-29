import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Dumbbell, Search, X } from 'lucide-react'
import ExerciseImage from '../components/ExerciseImage.jsx'
import { EQUIPMENT, EXERCISES, MUSCLES, MUSCLE_ORDER } from '../data/exercises.js'
import { getExerciseImage } from '../data/media.js'
import { formatTarget } from '../lib/format.js'

const EQUIPMENT_ORDER = ['dumbbells', 'barbell', 'kettlebell', 'bodyweight']

export default function Library() {
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState('all')
  const [equipment, setEquipment] = useState('all')

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return EXERCISES.filter((exercise) => {
      if (muscle !== 'all' && exercise.primary !== muscle && !exercise.secondary.includes(muscle)) return false
      if (equipment !== 'all' && exercise.equipment !== equipment) return false
      if (!normalized) return true
      const haystack = [
        exercise.name,
        MUSCLES[exercise.primary].label,
        ...exercise.secondary.map((item) => MUSCLES[item].label),
        EQUIPMENT[exercise.equipment].label
      ]
        .join(' ')
        .toLowerCase()
      return normalized.split(/\s+/).every((word) => haystack.includes(word))
    })
  }, [query, muscle, equipment])

  const hasFilters = query.trim() !== '' || muscle !== 'all' || equipment !== 'all'

  function clearFilters() {
    setQuery('')
    setMuscle('all')
    setEquipment('all')
  }

  return (
    <div className="page">
      <div className="page-heading">
        <p className="eyebrow">Técnica y ejercicios</p>
        <h1>Biblioteca</h1>
        <p className="page-heading__sub">
          {EXERCISES.length} ejercicios para hacer en casa con mancuernas, barra, kettlebell o tu propio peso. Todos incluyen técnica, errores frecuentes y progresión.
        </p>
      </div>

      <div className="search-box">
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar ejercicio o músculo…"
          aria-label="Buscar ejercicio o músculo"
        />
        {query && (
          <button type="button" className="search-box__clear" onClick={() => setQuery('')} aria-label="Limpiar búsqueda">
            <X size={16} />
          </button>
        )}
      </div>

      <div className="filter-group">
        <span className="filter-group__label">Equipo</span>
        <div className="chip-scroll" role="group" aria-label="Filtrar por equipo">
          <button type="button" className={`filter-chip ${equipment === 'all' ? 'is-active' : ''}`} aria-pressed={equipment === 'all'} onClick={() => setEquipment('all')}>
            Todos
          </button>
          {EQUIPMENT_ORDER.map((key) => (
            <button
              key={key}
              type="button"
              className={`filter-chip ${equipment === key ? 'is-active' : ''}`}
              aria-pressed={equipment === key}
              onClick={() => setEquipment(key)}
            >
              {key !== 'bodyweight' && <Dumbbell size={13} aria-hidden="true" />}
              {EQUIPMENT[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <span className="filter-group__label">Músculo</span>
        <div className="chip-scroll" role="group" aria-label="Filtrar por músculo">
          <button type="button" className={`filter-chip ${muscle === 'all' ? 'is-active' : ''}`} aria-pressed={muscle === 'all'} onClick={() => setMuscle('all')}>
            Todos
          </button>
          {MUSCLE_ORDER.map((key) => (
            <button
              key={key}
              type="button"
              className={`filter-chip ${muscle === key ? 'is-active' : ''}`}
              aria-pressed={muscle === key}
              onClick={() => setMuscle(key)}
            >
              {MUSCLES[key].short}
            </button>
          ))}
        </div>
      </div>

      <div className="results-bar">
        <span>
          {filtered.length} {filtered.length === 1 ? 'ejercicio' : 'ejercicios'}
        </span>
        {hasFilters && (
          <button type="button" className="text-link" onClick={clearFilters}>
            Limpiar filtros
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state__icon">
            <Search size={24} aria-hidden="true" />
          </span>
          <h2>Sin resultados</h2>
          <p>No hay ejercicios que coincidan con esos filtros. Prueba con otro músculo, equipo o búsqueda.</p>
          <button type="button" className="btn btn--secondary" onClick={clearFilters}>
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="library-grid">
          {filtered.map((exercise) => (
            <Link key={exercise.id} to={`/biblioteca/${exercise.id}`} className="library-card">
              <div className={`library-card__art ${getExerciseImage(exercise.id) ? 'library-card__art--photo' : ''}`}>
                <ExerciseImage exercise={exercise} />
              </div>
              <div className="library-card__body">
                <div className="badge-row">
                  <span className="badge badge--equipment">
                    <Dumbbell size={12} aria-hidden="true" />
                    {EQUIPMENT[exercise.equipment].label}
                  </span>
                  <span className="badge badge--soft">{exercise.level}</span>
                </div>
                <h2>{exercise.name}</h2>
                <p className="library-card__muscles">
                  {MUSCLES[exercise.primary].label}
                  {exercise.secondary.length > 0 && <span> · {exercise.secondary.slice(0, 2).map((item) => MUSCLES[item].short).join(', ')}</span>}
                </p>
                <div className="library-card__foot">
                  <span className="pill pill--soft">{formatTarget(exercise)}</span>
                  <ChevronRight size={18} aria-hidden="true" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
