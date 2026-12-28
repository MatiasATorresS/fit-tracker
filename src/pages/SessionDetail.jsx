import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Award, ChevronLeft, Clock, Dumbbell, ListChecks, Trash2, TrendingUp } from 'lucide-react'
import Modal from '../components/Modal.jsx'
import { getExercise, MUSCLES } from '../data/exercises.js'
import { getRoutine } from '../data/routines.js'
import { useApp } from '../context/AppContext.jsx'
import { formatDateLong, formatDuration, formatNumber, formatTime } from '../lib/dates.js'
import { formatSetValue } from '../lib/format.js'
import {
  completedSets,
  getExerciseRecord,
  sessionDurationSec,
  sessionSetCount,
  sessionVolume
} from '../lib/stats.js'

export default function SessionDetail() {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const { sessions, deleteSession, notify } = useApp()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const session = sessions.find((item) => item.id === sessionId)

  if (!session) {
    return (
      <div className="page">
        <div className="empty-state">
          <h1>Sesión no encontrada</h1>
          <p>Puede que se haya eliminado o que el enlace no sea correcto.</p>
          <Link to="/progreso" className="btn btn--primary">
            Ir a Progreso
          </Link>
        </div>
      </div>
    )
  }

  const routine = getRoutine(session.routineId)
  const sets = sessionSetCount(session)
  const volume = sessionVolume(session)
  const workedExercises = session.exercises.filter((entry) => completedSets(entry).length > 0)

  function handleDelete() {
    deleteSession(session.id)
    setConfirmOpen(false)
    notify('Sesión eliminada. El historial y la próxima sesión se han actualizado.', 'success')
    navigate('/progreso', { replace: true })
  }

  return (
    <div className="page">
      <Link to="/progreso" className="back-link">
        <ChevronLeft size={18} aria-hidden="true" />
        Progreso
      </Link>

      <div className="page-heading">
        <p className="eyebrow">{formatDateLong(session.finishedAt)} · {formatTime(session.finishedAt)}</p>
        <h1>{routine ? `${routine.name} · ${routine.title}` : `Rutina ${session.routineId}`}</h1>
      </div>

      <div className="stat-grid stat-grid--four">
        <div className="stat-card">
          <div className="stat-card__icon">
            <Clock size={18} aria-hidden="true" />
          </div>
          <span className="stat-card__label">Duración</span>
          <strong className="stat-card__value stat-card__value--sm">{formatDuration(sessionDurationSec(session))}</strong>
        </div>
        <div className="stat-card">
          <div className="stat-card__icon">
            <ListChecks size={18} aria-hidden="true" />
          </div>
          <span className="stat-card__label">Series</span>
          <strong className="stat-card__value">{sets}</strong>
        </div>
        <div className="stat-card">
          <div className="stat-card__icon">
            <TrendingUp size={18} aria-hidden="true" />
          </div>
          <span className="stat-card__label">Volumen</span>
          <strong className="stat-card__value">
            {formatNumber(volume)}
            <small> kg</small>
          </strong>
        </div>
        <div className="stat-card">
          <div className="stat-card__icon">
            <Dumbbell size={18} aria-hidden="true" />
          </div>
          <span className="stat-card__label">Ejercicios</span>
          <strong className="stat-card__value">{workedExercises.length}</strong>
        </div>
      </div>

      <section className="section" aria-labelledby="sesion-ejercicios-title">
        <div className="section__head">
          <h2 id="sesion-ejercicios-title">Lo que hiciste</h2>
        </div>
        <div className="session-exercises">
          {workedExercises.map((entry) => {
            const exercise = getExercise(entry.exerciseId)
            if (!exercise) return null
            const record = getExerciseRecord(exercise, sessions)
            const isRecord = record?.sessionId === session.id
            const doneSets = completedSets(entry)
            return (
              <article key={entry.exerciseId} className="panel-card session-exercise">
                <div className="session-exercise__head">
                  <div>
                    <Link to={`/biblioteca/${exercise.id}`} className="session-exercise__name">
                      {exercise.name}
                    </Link>
                    <p>{MUSCLES[exercise.primary].label}</p>
                  </div>
                  {isRecord && (
                    <span className="pill pill--accent">
                      <Award size={13} aria-hidden="true" />
                      Récord actual
                    </span>
                  )}
                </div>
                <div className="set-chip-row">
                  {doneSets.map((set, index) => (
                    <span key={index} className="set-chip">
                      <em>S{index + 1}</em>
                      {formatSetValue(exercise, set)}
                    </span>
                  ))}
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <button type="button" className="btn btn--danger-ghost btn--block" onClick={() => setConfirmOpen(true)}>
        <Trash2 size={17} aria-hidden="true" />
        Eliminar esta sesión
      </button>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="¿Eliminar esta sesión?"
        eyebrow="Esta acción no se puede deshacer"
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setConfirmOpen(false)}>
              Cancelar
            </button>
            <button type="button" className="btn btn--danger" onClick={handleDelete}>
              Sí, eliminar
            </button>
          </>
        }
      >
        <p className="modal-text">
          Se borrarán las {sets} series registradas el {formatDateLong(session.finishedAt)}. Los récords, gráficos y la próxima rutina recomendada se recalcularán sin esta sesión.
        </p>
      </Modal>
    </div>
  )
}
