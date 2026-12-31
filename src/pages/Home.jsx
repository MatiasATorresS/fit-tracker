import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Dumbbell,
  Flame,
  Play,
  Repeat,
  TrendingUp,
  UserRound
} from 'lucide-react'
import Modal from '../components/Modal.jsx'
import { WEEK_PLAN, getRoutine } from '../data/routines.js'
import { getExercise } from '../data/exercises.js'
import { useApp } from '../context/AppContext.jsx'
import { formatDateLong, formatNumber, formatShortDate, formatWeight, relativeDayLabel } from '../lib/dates.js'
import { GOAL_OPTIONS, getWeightDelta, optionLabel } from '../lib/profile.js'
import { getProgramWeek } from '../lib/program.js'
import { getSummaryStats, getTrainingSchedule, sessionSetCount, sessionVolume } from '../lib/stats.js'

export default function Home() {
  const { sessions, activeSession, profile, startSession, resumeSession, notify } = useApp()
  const navigate = useNavigate()
  const [skipRestOpen, setSkipRestOpen] = useState(false)

  const now = new Date()
  const schedule = getTrainingSchedule(sessions, now)
  const program = getProgramWeek(sessions, now)
  const summary = getSummaryStats(sessions, now, Math.min(profile.frequency, program.days))
  const weightDelta = getWeightDelta(profile)
  const nextRoutine = schedule.nextRoutine
  const activeRoutine = activeSession ? getRoutine(activeSession.routineId) : null
  const weeklyPercent = Math.min(100, Math.round((summary.week.count / summary.week.goal) * 100))

  function beginRoutine(routineId) {
    if (activeSession) {
      notify('Tienes una sesión en curso. Termínala o descártala para empezar otra.')
      navigate('/entrenar')
      return
    }
    const id = startSession(routineId)
    if (id) navigate('/entrenar')
    else notify('No se pudo iniciar la sesión. Inténtalo de nuevo.', 'error')
  }

  function continueSession() {
    if (activeSession?.pausedAt) resumeSession()
    navigate('/entrenar')
  }

  const activeDoneSets = activeSession ? activeSession.exercises.reduce((total, entry) => total + entry.sets.filter((set) => set.done).length, 0) : 0
  const activeTotalSets = activeSession ? activeSession.exercises.reduce((total, entry) => total + entry.sets.length, 0) : 0
  const activeExercise = activeSession?.exercises[activeSession.currentIndex]
  const activeExerciseName = activeExercise ? getExercise(activeExercise.exerciseId)?.name : ''

  return (
    <div className="page page--home">
      <div className="page-heading">
        <p className="eyebrow">{formatDateLong(now)}</p>
        <h1>{activeSession ? 'Tu sesión está esperando' : schedule.isRestDay ? 'Hoy toca recuperar' : 'Es día de entrenar'}</h1>
      </div>

      {activeSession && activeRoutine ? (
        <section className={`hero-card hero-card--active routine-tone--${activeRoutine.id}`} aria-labelledby="active-title">
          <div className="hero-card__top">
            <span className="pill pill--live">
              <span className="live-dot" aria-hidden="true" />
              {activeSession.pausedAt ? 'En pausa' : 'En curso'}
            </span>
            <span className="hero-card__date">Guardado en este dispositivo</span>
          </div>
          <div className="hero-card__body">
            <p className="eyebrow">{activeRoutine.name} · {activeRoutine.subtitle}</p>
            <h2 id="active-title">{activeRoutine.title}</h2>
            <p className="hero-card__text">
              {activeDoneSets} de {activeTotalSets} series completadas. Siguiente: {activeExerciseName}.
            </p>
            <div className="progress-line" aria-hidden="true">
              <span style={{ '--progress': activeTotalSets ? activeDoneSets / activeTotalSets : 0 }} />
            </div>
            <button type="button" className="btn btn--primary btn--lg btn--block" onClick={continueSession}>
              <Play size={18} fill="currentColor" aria-hidden="true" />
              {activeSession.pausedAt ? 'Reanudar sesión' : 'Continuar sesión'}
            </button>
          </div>
        </section>
      ) : schedule.isRestDay ? (
        <section className="hero-card hero-card--rest" aria-labelledby="rest-title">
          <div className="hero-card__top">
            <span className="pill">
              <Calendar size={13} aria-hidden="true" />
              Descanso
            </span>
            <span className="hero-card__date">{formatShortDate(schedule.nextDate)}</span>
          </div>
          <div className="hero-card__body">
            <p className="eyebrow">Recuperación</p>
            <h2 id="rest-title">Descansa hoy, entrena {relativeDayLabel(schedule.nextDate, now).toLowerCase()}</h2>
            <p className="hero-card__text">
              El músculo crece cuando se recupera. Tu próxima sesión es <strong>{nextRoutine.name}</strong> ({nextRoutine.title.toLowerCase()}) el{' '}
              {formatDateLong(schedule.nextDate)}.
            </p>
            <div className="hero-card__actions">
              <Link to={`/rutinas/${nextRoutine.id}`} className="btn btn--primary btn--lg">
                Ver {nextRoutine.name}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <button type="button" className="btn btn--ghost btn--lg" onClick={() => setSkipRestOpen(true)}>
                Entrenar hoy igual
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className={`hero-card routine-tone--${nextRoutine.id}`} aria-labelledby="next-title">
          <div className="hero-card__top">
            <span className="pill pill--accent">
              <Flame size={13} aria-hidden="true" />
              Próxima sesión
            </span>
            <span className="hero-card__date">{sessions.length === 0 ? 'Empieza hoy' : 'Hoy'}</span>
          </div>
          <div className="hero-card__body">
            <p className="eyebrow">{nextRoutine.name} · {nextRoutine.subtitle}</p>
            <h2 id="next-title">{nextRoutine.title}</h2>
            <p className="hero-card__text">{nextRoutine.shortDescription || nextRoutine.description}</p>
            <div className="meta-row">
              <span>
                <Dumbbell size={15} aria-hidden="true" />
                {nextRoutine.exerciseIds.length} ejercicios
              </span>
              <span>
                <Clock size={15} aria-hidden="true" />
                ~{nextRoutine.estimatedMin} min
              </span>
              <span>
                <Repeat size={15} aria-hidden="true" />
                {profile.frequency} veces por semana
              </span>
            </div>
            <button type="button" className="btn btn--primary btn--lg btn--block" onClick={() => beginRoutine(nextRoutine.id)}>
              <Play size={18} fill="currentColor" aria-hidden="true" />
              Empezar {nextRoutine.name}
            </button>
            <Link to={`/rutinas/${nextRoutine.id}`} className="hero-card__link">
              Ver ejercicios de la rutina
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="resumen-title">
        <div className="section__head">
          <h2 id="resumen-title">Tu progreso</h2>
          <Link to="/progreso" className="text-link">
            Ver todo <ChevronRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="stat-grid">
          <div className="stat-card stat-card--week">
            <div className="stat-card__icon">
              <Flame size={18} aria-hidden="true" />
            </div>
            <span className="stat-card__label">Esta semana</span>
            <strong className="stat-card__value">
              {summary.week.count}
              <small> / {summary.week.goal}</small>
            </strong>
            <div className="progress-line progress-line--sm" aria-hidden="true">
              <span style={{ '--progress': weeklyPercent / 100 }} />
            </div>
            <span className="stat-card__hint">{summary.week.remaining === 0 ? '¡Meta semanal completada!' : `Faltan ${summary.week.remaining} sesiones`}</span>
          </div>
          <div className="stat-card">
            <div className="stat-card__icon">
              <CheckCircle2 size={18} aria-hidden="true" />
            </div>
            <span className="stat-card__label">Sesiones</span>
            <strong className="stat-card__value">{summary.totalSessions}</strong>
            <span className="stat-card__hint">
              {summary.totalSessions === 0 ? 'Tu primera sesión cuenta' : summary.totalSets === 1 ? '1 serie registrada' : `${summary.totalSets} series registradas`}
            </span>
          </div>
          <div className="stat-card">
            <div className="stat-card__icon">
              <TrendingUp size={18} aria-hidden="true" />
            </div>
            <span className="stat-card__label">Volumen</span>
            <strong className="stat-card__value">
              {formatNumber(summary.totalVolume)}
              <small> kg</small>
            </strong>
            <span className="stat-card__hint">Peso × repeticiones</span>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="perfil-resumen-title">
        <div className="section__head">
          <h2 id="perfil-resumen-title">Tu perfil</h2>
          <Link to="/perfil" className="text-link">
            Ver perfil <ChevronRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <Link to="/perfil" className="alt-card profile-link-card">
          <span className="profile-link-card__icon" aria-hidden="true">
            <UserRound size={20} />
          </span>
          <div className="profile-link-card__text">
            <span className="alt-card__eyebrow">
              Peso actual · {weightDelta === 0 ? 'sin cambios desde el inicio' : `${weightDelta > 0 ? '+' : ''}${formatWeight(weightDelta)} kg desde el inicio`}
            </span>
            <strong>
              {formatWeight(profile.weightKg)} kg · {optionLabel(GOAL_OPTIONS, profile.goal)}
            </strong>
          </div>
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      </section>

      {sessions.length === 0 && !activeSession && (
        <section className="section" aria-labelledby="como-title">
          <div className="section__head">
            <h2 id="como-title">Cómo empezar</h2>
          </div>
          <div className="info-card">
            <ul className="onboarding-list">
              <li>
                <span className="onboarding-list__num">1</span>
                <div>
                  <strong>Sigue tu rutina Full Body</strong>
                  <p>Tres sesiones de cuerpo completo por semana, en días no consecutivos (por ejemplo, lunes, miércoles y viernes).</p>
                </div>
              </li>
              <li>
                <span className="onboarding-list__num">2</span>
                <div>
                  <strong>Empieza con cargas manejables</strong>
                  <p>La app te propone un peso inicial suave y te guía con la técnica de cada ejercicio.</p>
                </div>
              </li>
              <li>
                <span className="onboarding-list__num">3</span>
                <div>
                  <strong>Registra cada serie</strong>
                  <p>Cuando completes el tope de repeticiones en todas las series durante dos sesiones seguidas, te sugerirá subir el peso o añadir una serie.</p>
                </div>
              </li>
            </ul>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="semana-title">
        <div className="section__head">
          <h2 id="semana-title">Tu semana</h2>
          <Link to={`/rutinas/${nextRoutine.id}`} className="text-link">
            Ver {nextRoutine.name} <ChevronRight size={15} aria-hidden="true" />
          </Link>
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
        <p className="week-plan__note">El cuarto día es opcional y se valorará más adelante según tu recuperación. Si un día te toca descanso, la app te lo recordará.</p>
      </section>

      {sessions.length > 0 && (
        <section className="section" aria-labelledby="ultimas-title">
          <div className="section__head">
            <h2 id="ultimas-title">Últimas sesiones</h2>
            <Link to="/progreso" className="text-link">
              Historial <ChevronRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="list-card">
            {[...sessions]
              .sort((a, b) => new Date(b.finishedAt) - new Date(a.finishedAt))
              .slice(0, 3)
              .map((session) => {
                const routine = getRoutine(session.routineId)
                return (
                  <Link key={session.id} to={`/historial/${session.id}`} className="list-row">
                    <span className={`routine-dot routine-tone--${session.routineId}`}>{session.routineId}</span>
                    <div className="list-row__main">
                      <strong>{routine ? routine.name : `Rutina ${session.routineId}`}</strong>
                      <span>{formatDateLong(session.finishedAt)}</span>
                    </div>
                    <div className="list-row__side">
                      <strong>{formatNumber(sessionVolume(session))} kg</strong>
                      <span>{sessionSetCount(session)} series</span>
                    </div>
                    <ChevronRight size={17} className="list-row__chevron" aria-hidden="true" />
                  </Link>
                )
              })}
          </div>
        </section>
      )}

      <Modal
        open={skipRestOpen}
        onClose={() => setSkipRestOpen(false)}
        title="¿Entrenar hoy de todas formas?"
        eyebrow="Día de descanso"
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setSkipRestOpen(false)}>
              Descansar
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                setSkipRestOpen(false)
                beginRoutine(schedule.nextRoutineId)
              }}
            >
              Entrenar hoy
            </button>
          </>
        }
      >
        <p className="modal-text">
          Lo recomendable es descansar al menos un día entre sesiones: tu cuerpo aprovecha mejor el estímulo y reduces el riesgo de lesiones.
        </p>
        <p className="modal-text">
          Si aun así te sientes recuperado y quieres entrenar, puedes hacerlo. La próxima sesión sería <strong>{schedule.nextRoutine.name}</strong>.
        </p>
      </Modal>
    </div>
  )
}
