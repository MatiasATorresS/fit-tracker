import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Clock, Dumbbell, Info, ListChecks, Play, Target } from 'lucide-react'
import { EQUIPMENT, EXERCISE_MAP, MUSCLES } from '../data/exercises.js'
import { getRoutine, PREP_STEPS, PROGRAM, SESSION_FLOW, WARMUP_STEPS } from '../data/routines.js'
import ExerciseImage from '../components/ExerciseImage.jsx'
import { useApp } from '../context/AppContext.jsx'
import { formatRest, formatTarget } from '../lib/format.js'
import { getProgramWeek } from '../lib/program.js'

export default function RoutineDetail() {
  const { routineId } = useParams()
  const navigate = useNavigate()
  const { activeSession, sessions, profile, startSession, notify } = useApp()
  const routine = getRoutine(routineId)

  if (!routine) {
    return (
      <div className="page">
        <div className="empty-state">
          <h1>Rutina no encontrada</h1>
          <p>La rutina que buscas no existe.</p>
          <Link to="/rutinas" className="btn btn--primary">
            Ver mis rutinas
          </Link>
        </div>
      </div>
    )
  }

  const exercises = routine.exerciseIds.map((id) => EXERCISE_MAP[id]).filter(Boolean)
  const totalSets = exercises.reduce((total, exercise) => total + exercise.target.sets, 0)
  const isActive = activeSession?.routineId === routine.id
  const program = getProgramWeek(sessions)
  const protein = [1.6, 2].map((factor) => Math.round(profile.weightKg * factor))

  function start() {
    if (activeSession) {
      notify('Tienes una sesión en curso. Termínala o descártala para empezar otra.')
      navigate('/entrenar')
      return
    }
    const id = startSession(routine.id)
    if (id) navigate('/entrenar')
    else notify('No se pudo iniciar la sesión. Inténtalo de nuevo.', 'error')
  }

  return (
    <div className="page page--routine-detail">
      <Link to="/rutinas" className="back-link">
        <ChevronLeft size={18} aria-hidden="true" />
        Rutinas
      </Link>

      <section className={`routine-hero routine-tone--${routine.id}`}>
        <div className="routine-hero__head">
          <span className="routine-card__letter routine-card__letter--lg" aria-hidden="true">
            {routine.id}
          </span>
          <div>
            <p className="eyebrow">{routine.name} · {routine.subtitle}</p>
            <h1>{routine.title}</h1>
          </div>
        </div>
        <p className="routine-hero__desc">{routine.description}</p>
        {routine.archived && (
          <p className="routine-hero__archived">
            <Info size={15} aria-hidden="true" />
            Plan anterior. La rutina recomendada ahora es Full Body, 3 veces por semana.
          </p>
        )}
        <div className="meta-row">
          <span>
            <Dumbbell size={15} aria-hidden="true" />
            {exercises.length} ejercicios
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
        <button type="button" className="btn btn--primary btn--lg btn--block" onClick={start}>
          <Play size={18} fill="currentColor" aria-hidden="true" />
          {isActive ? 'Continuar sesión' : `Empezar ${routine.name}`}
        </button>
      </section>

      <section className="section" aria-labelledby="ejercicios-title">
        <div className="section__head">
          <h2 id="ejercicios-title">Ejercicios</h2>
          <span className="section__hint">Toca uno para ver la técnica</span>
        </div>
        <ol className="exercise-list">
          {exercises.map((exercise, index) => (
            <li key={exercise.id}>
              <Link to={`/biblioteca/${exercise.id}`} className="exercise-row">
                <span className="exercise-row__num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="exercise-row__thumb" aria-hidden="true">
                  <ExerciseImage exercise={exercise} />
                </span>
                <div className="exercise-row__main">
                  <strong>{exercise.name}</strong>
                  <span>
                    {MUSCLES[exercise.primary].label} · {EQUIPMENT[exercise.equipment].label}
                  </span>
                  <div className="exercise-row__meta">
                    <em>{formatTarget(exercise)}</em>
                    {exercise.weightNote && <em>{exercise.weightNote}</em>}
                    <em>Descanso {formatRest(exercise.target.restSec)}</em>
                  </div>
                </div>
                <ChevronRight size={18} className="exercise-row__chevron" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <div className="info-card">
        <Info size={19} aria-hidden="true" />
        <div>
          <strong>Calentamiento antes de entrenar (7–8 min · sin discos ni mancuernas)</strong>
          <ul>
            {WARMUP_STEPS.map((step) => (
              <li key={step.name}>
                <strong>{step.name}</strong> ({step.duration}) — {step.detail}
              </li>
            ))}
          </ul>
          <p><strong>Preparación específica (2–4 min, no cuenta como serie):</strong></p>
          <ul>
            {PREP_STEPS.map((step) => (
              <li key={step.name}>
                <strong>{step.name}:</strong> {step.detail}
              </li>
            ))}
          </ul>
          <p><strong>Tu sesión completa:</strong></p>
          <ul>
            {SESSION_FLOW.map((item) => (
              <li key={item.phase}>
                <strong>{item.phase}:</strong> {item.detail}
              </li>
            ))}
          </ul>
          <p>El calentamiento debe prepararte, no cansarte. Antes de cargar, comprueba que los seguros estén firmes.</p>
        </div>
      </div>

      {!routine.archived && (
        <>
          <div className="info-card">
            <Target size={19} aria-hidden="true" />
            <div>
              <strong>{program.finished ? 'Programa de 6 semanas completado' : `Semana ${program.week} de 6`}</strong>
              <ul>
                {PROGRAM.map((item) => (
                  <li key={item.week}>
                    {item.week === program.week ? <strong>Semana {item.week}</strong> : `Semana ${item.week}`}: {item.days} días · {item.goal}
                  </li>
                ))}
              </ul>
              <p>
                Cuando completes el máximo de repeticiones con buena técnica en dos sesiones seguidas, la app te propondrá progresar. No hace falta subir todos los ejercicios a la vez.
              </p>
            </div>
          </div>

          <div className="info-card">
            <Info size={19} aria-hidden="true" />
            <div>
              <strong>Alimentación y recuperación</strong>
              <ul>
                <li>Proteína: aprox. {protein[0]}–{protein[1]} g al día</li>
                <li>Tres comidas principales y una colación si la necesitas</li>
                <li>Calorías suficientes para subir de peso de forma gradual</li>
                <li>Dormir 7–9 horas</li>
                <li>Registrar tu peso en condiciones similares</li>
              </ul>
              <p>Es una referencia general, no una indicación médica.</p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
