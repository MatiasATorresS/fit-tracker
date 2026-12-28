import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { ArrowRight, Calendar, ChevronRight, Clock, Dumbbell, ListChecks, Play } from 'lucide-react'
import { EXERCISE_MAP, MUSCLES } from '../data/exercises.js'
import { ROUTINES } from '../data/routines.js'
import { useApp } from '../context/AppContext.jsx'
import { getTrainingSchedule } from '../lib/stats.js'

function routineMuscles(routine) {
  const ids = []
  for (const exerciseId of routine.exerciseIds) {
    const exercise = EXERCISE_MAP[exerciseId]
    if (exercise && !ids.includes(exercise.primary)) ids.push(exercise.primary)
  }
  return ids
}

export default function Routines() {
  const navigate = useNavigate()
  const { sessions, activeSession, startSession, notify } = useApp()
  const schedule = getTrainingSchedule(sessions, new Date())

  function start(routineId) {
    if (activeSession) {
      notify('Tienes una sesión en curso. Termínala o descártala para empezar otra.')
      navigate('/entrenar')
      return
    }
    const id = startSession(routineId)
    if (id) navigate('/entrenar')
    else notify('No se pudo iniciar la sesión. Inténtalo de nuevo.', 'error')
  }

  return (
    <div className="page">
      <div className="page-heading">
        <p className="eyebrow">Entrenamiento</p>
        <h1>Tus rutinas</h1>
        <p className="page-heading__sub">
          Tres sesiones de cuerpo completo para entrenar en casa en días no consecutivos. La app rota A → B → C según tu última sesión.
        </p>
      </div>

      <div className="info-card info-card--compact">
        <Calendar size={18} aria-hidden="true" />
        <p>
          <strong>{schedule.isRestDay ? 'Hoy toca descansar.' : 'Hoy puedes entrenar.'}</strong>{' '}
          {schedule.isRestDay
            ? `La próxima sesión recomendada es la Rutina ${schedule.nextRoutineId} (${schedule.nextRoutine.title}).`
            : `La próxima sesión recomendada es la Rutina ${schedule.nextRoutineId} (${schedule.nextRoutine.title}).`}
        </p>
      </div>

      <div className="routine-list">
        {ROUTINES.map((routine) => {
          const isNext = schedule.nextRoutineId === routine.id
          const isActive = activeSession?.routineId === routine.id
          const totalSets = routine.exerciseIds.reduce((total, id) => total + (EXERCISE_MAP[id]?.target.sets || 0), 0)
          return (
            <article key={routine.id} className={`routine-card routine-tone--${routine.id} ${isNext ? 'is-next' : ''}`}>
              <div className="routine-card__head">
                <span className="routine-card__letter" aria-hidden="true">
                  {routine.id}
                </span>
                <div className="routine-card__title">
                  <div className="badge-row">
                    <span className="pill pill--soft">Rutina {routine.id}</span>
                    {isActive && <span className="pill pill--live">En curso</span>}
                    {isNext && !isActive && <span className="pill pill--accent">Siguiente</span>}
                  </div>
                  <h2>{routine.title}</h2>
                  <p>{routine.subtitle}</p>
                </div>
              </div>
              <p className="routine-card__desc">{routine.description}</p>
              <div className="meta-row">
                <span>
                  <Dumbbell size={15} aria-hidden="true" />
                  {routine.exerciseIds.length} ejercicios
                </span>
                <span>
                  <ListChecks size={15} aria-hidden="true" />
                  {totalSets} series
                </span>
                <span>
                  <Clock size={15} aria-hidden="true" />
                  ~{routine.estimatedMin} min
                </span>
              </div>
              <div className="muscle-list muscle-list--compact">
                {routineMuscles(routine).map((muscle) => (
                  <span key={muscle} className="muscle-chip">
                    {MUSCLES[muscle].short}
                  </span>
                ))}
              </div>
              <div className="routine-card__actions">
                <Link to={`/rutinas/${routine.id}`} className="btn btn--secondary">
                  Ver rutina
                  <ChevronRight size={17} aria-hidden="true" />
                </Link>
                <button type="button" className="btn btn--primary" onClick={() => start(routine.id)}>
                  <Play size={17} fill="currentColor" aria-hidden="true" />
                  {isActive ? 'Continuar' : 'Empezar'}
                </button>
              </div>
            </article>
          )
        })}
      </div>

      <div className="info-card">
        <Calendar size={19} aria-hidden="true" />
        <div>
          <strong>Descanso entre sesiones</strong>
          <p>
            Entrena como máximo en días alternos (por ejemplo, lunes, miércoles y viernes). Si entrenas dos días seguidos, el músculo no termina de recuperarse y la técnica se resiente.
          </p>
        </div>
      </div>

      <Link to="/biblioteca" className="alt-card">
        <div>
          <span className="alt-card__eyebrow">¿Quieres cambiar un ejercicio?</span>
          <strong>Explora la biblioteca y sus alternativas</strong>
        </div>
        <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </div>
  )
}
