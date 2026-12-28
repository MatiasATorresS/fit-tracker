import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { ArrowRight, Calendar, ChevronRight, Clock, Dumbbell, ListChecks, Play, Repeat } from 'lucide-react'
import { EXERCISE_MAP, MUSCLES } from '../data/exercises.js'
import { ACTIVE_ROUTINES, WEEK_PLAN } from '../data/routines.js'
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
        <h1>Tu rutina</h1>
        <p className="page-heading__sub">
          Una sola rutina de cuerpo completo para repetir tres veces por semana en días no consecutivos. La misma sesión te ayuda a practicar los movimientos y medir tu progreso.
        </p>
      </div>

      <div className="info-card info-card--compact">
        <Calendar size={18} aria-hidden="true" />
        <p>
          <strong>{schedule.isRestDay ? 'Hoy toca descansar.' : 'Hoy puedes entrenar.'}</strong>{' '}
          {`La próxima sesión es ${schedule.nextRoutine.name} (${schedule.nextRoutine.title.toLowerCase()}).`}
        </p>
      </div>

      <div className="routine-list">
        {ACTIVE_ROUTINES.map((routine) => {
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
                    <span className="pill pill--soft">Rutina principal</span>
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
                <span>
                  <Repeat size={15} aria-hidden="true" />
                  3 veces por semana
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

      <section className="section" aria-labelledby="semana-rutina-title">
        <div className="section__head">
          <h2 id="semana-rutina-title">Semana sugerida</h2>
        </div>
        <ul className="week-plan">
          {WEEK_PLAN.map((item) => {
            const isTraining = item.label === 'Full Body'
            return (
              <li key={item.day} className={`week-plan__row ${isTraining ? 'is-training' : ''}`}>
                <span className="week-plan__day">{item.day}</span>
                <span className="week-plan__label">{item.label}</span>
              </li>
            )
          })}
        </ul>
        <p className="week-plan__note">
          El cuarto día queda como opcional más adelante, cuando conozcamos tu recuperación. No hace falta entrenar más días para progresar.
        </p>
      </section>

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
