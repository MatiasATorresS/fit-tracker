import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, Dumbbell, Info, TrendingUp, X } from 'lucide-react'
import { EQUIPMENT, getExercise, MUSCLES } from '../data/exercises.js'
import { ACTIVE_ROUTINES, getRoutine } from '../data/routines.js'
import { useApp } from '../context/AppContext.jsx'
import { formatShortDate } from '../lib/dates.js'
import { formatRest, formatSetsGrouped, formatTarget } from '../lib/format.js'
import { getMaxWeight, getProgression, loadUnitLabel } from '../lib/progression.js'
import { getExerciseHistory } from '../lib/stats.js'
import ExerciseArt from './ExerciseArt.jsx'
import ExerciseImage from './ExerciseImage.jsx'
import ExerciseVideo from './ExerciseVideo.jsx'
import { getExerciseImage } from '../data/media.js'

export default function ExerciseGuide({ exercise, onNavigate, hideName = false }) {
  const { sessions, limits } = useApp()
  const progression = getProgression(exercise, sessions, limits)
  const history = getExerciseHistory(sessions, exercise.id).slice(-3).reverse()
  const easier = exercise.easier ? getExercise(exercise.easier) : null
  const routinesWithExercise = ACTIVE_ROUTINES.filter((routine) => routine.exerciseIds.includes(exercise.id))
  const maxWeight = getMaxWeight(exercise, limits)
  // Si la foto IA hace de portada del vídeo, arriba se muestra la ilustración
  // para no repetir la misma imagen dos veces en la ficha.
  const photoIsVideoPoster = Boolean(exercise.video && getExerciseImage(exercise.id))

  return (
    <div className="guide">
      <div className={`guide__art ${getExerciseImage(exercise.id) && !photoIsVideoPoster ? 'guide__art--photo' : ''}`}>
        {photoIsVideoPoster ? <ExerciseArt art={exercise.art} name={exercise.name} /> : <ExerciseImage exercise={exercise} />}
      </div>

      <div className="guide__intro">
        <div className="badge-row">
          <span className="badge badge--equipment">
            <Dumbbell size={13} aria-hidden="true" />
            {EQUIPMENT[exercise.equipment].label}
          </span>
          <span className="badge badge--soft">{exercise.level}</span>
        </div>
        {!hideName && <h2 className="guide__name">{exercise.name}</h2>}
        <p className="guide__summary">{exercise.summary}</p>
      </div>

      <div className="guide__stats">
        <div>
          <span>Series</span>
          <strong>{exercise.target.sets}</strong>
        </div>
        <div>
          <span>Repeticiones</span>
          <strong>
            {exercise.target.repsMin}–{exercise.target.repsMax} {exercise.target.unit === 'seg' ? 's' : ''}
          </strong>
        </div>
        <div>
          <span>Descanso</span>
          <strong>{formatRest(exercise.target.restSec)}</strong>
        </div>
      </div>

      <section className="guide__section" aria-labelledby="musculos-title">
        <h3 id="musculos-title" className="section-label">
          Músculos trabajados
        </h3>
        <div className="muscle-list">
          <span className="muscle-chip muscle-chip--primary">
            {MUSCLES[exercise.primary].label} <em>principal</em>
          </span>
          {exercise.secondary.map((muscle) => (
            <span key={muscle} className="muscle-chip">
              {MUSCLES[muscle].label}
            </span>
          ))}
        </div>
        {maxWeight > 0 && (
          <p className="guide__equipment-note">
            <Info size={14} aria-hidden="true" />
            Con tu equipo: máximo {String(maxWeight).replace('.', ',')} kg {loadUnitLabel(exercise)}.
          </p>
        )}
      </section>

      {exercise.video && (
        <section className="guide__section" aria-labelledby="video-title">
          <h3 id="video-title" className="section-label">
            Vídeo demostrativo
          </h3>
          <ExerciseVideo exercise={exercise} />
        </section>
      )}

      <section className="guide__section" aria-labelledby="pasos-title">
        <h3 id="pasos-title" className="section-label">
          Cómo hacerlo
        </h3>
        <ol className="step-list">
          {exercise.steps.map((step, index) => (
            <li key={index}>
              <span className="step-list__num" aria-hidden="true">
                {index + 1}
              </span>
              <p>{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="guide__section" aria-labelledby="consejos-title">
        <h3 id="consejos-title" className="section-label">
          Consejos técnicos
        </h3>
        <ul className="tip-list">
          {exercise.tips.map((tip, index) => (
            <li key={index}>
              <Check size={16} aria-hidden="true" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="guide__section" aria-labelledby="errores-title">
        <h3 id="errores-title" className="section-label">
          Errores frecuentes
        </h3>
        <ul className="tip-list tip-list--mistakes">
          {exercise.mistakes.map((mistake, index) => (
            <li key={index}>
              <X size={16} aria-hidden="true" />
              <span>{mistake}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={`progress-card progress-card--${progression.status}`} aria-labelledby="progresion-title">
        <div className="progress-card__head">
          <span className="progress-card__icon">
            <TrendingUp size={17} aria-hidden="true" />
          </span>
          <div>
            <p id="progresion-title" className="progress-card__eyebrow">
              Tu progresión
            </p>
            <h3>{progression.headline}</h3>
          </div>
        </div>
        <p className="progress-card__detail">{progression.detail}</p>
        <div className="progress-card__foot">
          <span className="pill pill--accent">{progression.action}</span>
          <span className="progress-card__rule">Sube tras 2 sesiones en el tope · nunca por encima de tu límite</span>
        </div>
      </section>

      {easier && (
        <Link
          to={`/biblioteca/${easier.id}`}
          className="alt-card"
          onClick={onNavigate}
        >
          <div>
            <span className="alt-card__eyebrow">¿Te resulta demasiado difícil?</span>
            <strong>{easier.name}</strong>
          </div>
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      )}

      {history.length > 0 && (
        <section className="guide__section" aria-labelledby="historial-ejercicio-title">
          <h3 id="historial-ejercicio-title" className="section-label">
            Tus últimas sesiones
          </h3>
          <ul className="mini-history">
            {history.map((entry) => (
              <li key={entry.sessionId}>
                <div>
                  <strong>{formatShortDate(entry.date)}</strong>
                  <span>{getRoutine(entry.routineId)?.name || `Rutina ${entry.routineId}`}</span>
                </div>
                <p>{formatSetsGrouped(exercise, entry.sets)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {routinesWithExercise.length > 0 && (
        <div className="guide__routines">
          <span className="section-label">Aparece en</span>
          <div className="badge-row">
            {routinesWithExercise.map((routine) => (
              <Link key={routine.id} to={`/rutinas/${routine.id}`} className="pill" onClick={onNavigate}>
                {routine.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      <p className="guide__footnote">
        Objetivo orientativo: {formatTarget(exercise)}. Ajusta siempre según tu técnica y cómo te sientas.
      </p>
    </div>
  )
}
