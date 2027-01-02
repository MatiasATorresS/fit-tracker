import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Check,
  Clock,
  Flag,
  Info,
  Pause,
  Play,
  Plus,
  TrendingUp,
  X
} from 'lucide-react'
import ExerciseArt from '../components/ExerciseArt.jsx'
import ExerciseImage from '../components/ExerciseImage.jsx'
import ExerciseGuide from '../components/ExerciseGuide.jsx'
import ExerciseVideo from '../components/ExerciseVideo.jsx'
import Modal from '../components/Modal.jsx'
import NumberField from '../components/NumberField.jsx'
import RestTimer from '../components/RestTimer.jsx'
import { EQUIPMENT, getExercise, LOAD_TYPES, MUSCLES } from '../data/exercises.js'
import { getRoutine, PREP_STEPS, WARMUP_STEPS } from '../data/routines.js'
import { useApp } from '../context/AppContext.jsx'
import { formatClock, formatNumber, formatWeight } from '../lib/dates.js'
import { unlockAudio, vibrate } from '../lib/feedback.js'
import { formatRest, formatSetsGrouped, formatTarget } from '../lib/format.js'
import { getMaxWeight, getProgression } from '../lib/progression.js'
import { getExerciseHistory } from '../lib/stats.js'

export default function Workout() {
  const {
    activeSession,
    sessions,
    limits,
    preferences,
    updateSet,
    toggleSet,
    addSet,
    removeLastSet,
    goToExercise,
    skipRest,
    adjustRest,
    pauseSession,
    resumeSession,
    finishSession,
    discardSession,
    notify,
    maxSetsPerExercise
  } = useApp()
  const navigate = useNavigate()
  const [now, setNow] = useState(() => Date.now())
  const [finishOpen, setFinishOpen] = useState(false)
  const [discardOpen, setDiscardOpen] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const [finishError, setFinishError] = useState('')
  const [warmupDone, setWarmupDone] = useState(false)
  const [checkedWarmup, setCheckedWarmup] = useState({})
  const setRowRefs = useRef([])

  const pausedAt = activeSession?.pausedAt || null
  const hasSession = Boolean(activeSession)

  useEffect(() => {
    if (!hasSession || pausedAt) return undefined
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [hasSession, pausedAt])

  if (!activeSession) {
    return (
      <div className="workout-empty">
        <span className="brand__mark" aria-hidden="true">
          <Clock size={20} />
        </span>
        <h1>No hay ninguna sesión activa</h1>
        <p>Empieza una rutina desde Inicio o desde la pestaña Rutinas. Tu progreso se guardará automáticamente.</p>
        <Link to="/" className="btn btn--primary btn--lg">
          Ir a Inicio
        </Link>
      </div>
    )
  }

  const routine = getRoutine(activeSession.routineId)
  const currentIndex = activeSession.currentIndex
  const entry = activeSession.exercises[currentIndex]
  const exercise = getExercise(entry.exerciseId)
  if (!routine || !entry || !exercise) {
    return (
      <div className="workout-empty">
        <h1>No se pudo cargar la sesión</h1>
        <p>Los datos de esta sesión no son válidos. Puedes descartarla y empezar de nuevo.</p>
        <button
          type="button"
          className="btn btn--primary btn--lg"
          onClick={() => {
            discardSession()
            navigate('/', { replace: true })
          }}
        >
          Descartar y volver a Inicio
        </button>
      </div>
    )
  }

  const isPaused = Boolean(activeSession.pausedAt)
  const exercises = activeSession.exercises
  const totalSets = exercises.reduce((total, item) => total + item.sets.length, 0)
  const doneSets = exercises.reduce((total, item) => total + item.sets.filter((set) => set.done).length, 0)
  const completedExercises = exercises.filter((item) => item.sets.length > 0 && item.sets.every((set) => set.done)).length
  const completeness = totalSets > 0 ? doneSets / totalSets : 0
  const elapsedEnd = activeSession.pausedAt ? new Date(activeSession.pausedAt).getTime() : now
  const elapsedSec = Math.max(0, Math.floor((elapsedEnd - new Date(activeSession.startedAt).getTime() - (activeSession.pausedMs || 0)) / 1000))
  const volume = exercises.reduce(
    (total, item) => total + item.sets.filter((set) => set.done).reduce((sum, set) => sum + (Number(set.weight) || 0) * (Number(set.reps) || 0), 0),
    0
  )

  const progression = getProgression(exercise, sessions, limits)
  const history = getExerciseHistory(sessions, exercise.id)
  const previous = history[history.length - 1] || null
  const maxWeight = getMaxWeight(exercise, limits)
  const isBodyweight = exercise.loadType === 'bodyweight'
  const unitLabel = exercise.target.unit === 'seg' ? 'Seg' : 'Reps'
  const weightLabel = isBodyweight ? 'Peso' : 'Peso (kg)'
  const canAddSet = entry.sets.length < maxSetsPerExercise

  function handleToggle(setIndex) {
    const set = entry.sets[setIndex]
    if (set.done) {
      toggleSet(currentIndex, setIndex)
      return
    }
    if (!(Number(set.reps) > 0)) {
      notify('Introduce las repeticiones (o segundos) realizadas antes de marcar la serie.', 'error')
      return
    }
    unlockAudio()
    vibrate(25)
    toggleSet(currentIndex, setIndex)
    // Desplaza la siguiente serie sin completar para que el temporizador de descanso no la tape.
    const nextSetIndex = entry.sets.findIndex((item, index) => index !== setIndex && !item.done)
    if (nextSetIndex >= 0) {
      window.setTimeout(() => setRowRefs.current[nextSetIndex]?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60)
    }
  }

  function handleGoTo(index) {
    goToExercise(index)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handlePause() {
    setNow(Date.now())
    pauseSession()
    vibrate(20)
  }

  function handleFinish() {
    const id = finishSession()
    if (!id) {
      setFinishError('Completa al menos una serie antes de finalizar. Si quieres salir sin guardar, descarta la sesión.')
      return
    }
    setFinishOpen(false)
    notify('Entrenamiento guardado. ¡Buen trabajo!', 'success')
    navigate(`/historial/${id}`, { replace: true })
  }

  function handleDiscard() {
    discardSession()
    setDiscardOpen(false)
    notify('Sesión descartada.')
    navigate('/', { replace: true })
  }

  function handleExitPaused() {
    setNow(Date.now())
    navigate('/')
    notify('Sesión pausada. Puedes reanudarla cuando quieras desde Inicio.')
  }

  const inWarmup = !warmupDone && currentIndex === 0 && doneSets === 0
  const warmupCheckedCount = WARMUP_STEPS.filter((step) => checkedWarmup[step.name]).length
  const prepCheckedCount = PREP_STEPS.filter((step) => checkedWarmup[`prep:${step.name}`]).length
  const totalWarmupItems = WARMUP_STEPS.length + PREP_STEPS.length
  const warmupTotalDone = warmupCheckedCount + prepCheckedCount
  const allWarmupChecked = warmupTotalDone === totalWarmupItems

  function toggleAllWarmup() {
    if (allWarmupChecked) {
      setCheckedWarmup({})
      return
    }
    const next = {}
    WARMUP_STEPS.forEach((step) => {
      next[step.name] = true
    })
    PREP_STEPS.forEach((step) => {
      next[`prep:${step.name}`] = true
    })
    setCheckedWarmup(next)
  }

  return (
    <div className="workout">
      <header className="workout-top">
        <button type="button" className="workout-top__btn" onClick={handlePause} disabled={isPaused}>
          <Pause size={17} aria-hidden="true" />
          <span>Pausar</span>
        </button>
        <div className="workout-top__center">
          <span>{inWarmup ? 'Calentamiento' : routine.name}</span>
          <strong>{formatClock(elapsedSec)}</strong>
        </div>
        <button type="button" className="workout-top__btn workout-top__btn--finish" onClick={() => { setFinishError(''); setFinishOpen(true) }}>
          <Flag size={16} aria-hidden="true" />
          <span>Finalizar</span>
        </button>
      </header>
      <div className="workout-progress" aria-hidden="true">
        <span style={{ '--progress': inWarmup ? warmupTotalDone / totalWarmupItems : completeness }} />
      </div>

      <main className="workout-main">
        {!inWarmup && (
          <>
            <div className="workout-pills" role="tablist" aria-label="Ejercicios de la rutina">
              {exercises.map((item, index) => {
                const itemExercise = getExercise(item.exerciseId)
                const done = item.sets.length > 0 && item.sets.every((set) => set.done)
                return (
                  <button
                    key={item.exerciseId}
                    type="button"
                    role="tab"
                    aria-selected={index === currentIndex}
                    aria-label={`Ejercicio ${index + 1} de ${exercises.length}: ${itemExercise?.name || ''}${done ? ', completado' : ''}`}
                    className={`workout-pill ${index === currentIndex ? 'is-current' : ''} ${done ? 'is-done' : ''}`}
                    onClick={() => handleGoTo(index)}
                  >
                    {done ? <Check size={15} strokeWidth={3} aria-hidden="true" /> : index + 1}
                  </button>
                )
              })}
            </div>

            <div className="workout-count">
              <span>
                Ejercicio {currentIndex + 1} de {exercises.length}
              </span>
              <span>
                {doneSets} de {totalSets} series
              </span>
            </div>
          </>
        )}

        {inWarmup ? (
          <section className="sets-card" aria-labelledby="warmup-title">
            <div className="sets-card__head">
              <div>
                <p className="eyebrow">Paso previo · 7–8 min</p>
                <h1 id="warmup-title">Calentamiento</h1>
                <p>Sin discos ni mancuernas · prepárate sin cansarte</p>
              </div>
              <span className="pill pill--soft">
                {warmupCheckedCount}/{WARMUP_STEPS.length}
              </span>
            </div>
            <button type="button" className="btn btn--ghost btn--sm warmup-toggle" onClick={toggleAllWarmup}>
              {allWarmupChecked ? 'Desmarcar todo' : 'Marcar todo'}
            </button>
            <div className="set-rows">
              {WARMUP_STEPS.map((step, index) => {
                const isChecked = Boolean(checkedWarmup[step.name])
                return (
                  <div
                    key={step.name}
                    className={`set-row ${isChecked ? 'is-done' : ''}`}
                    style={{ gridTemplateColumns: '28px 1fr auto', gap: '12px', alignItems: 'center', cursor: 'pointer' }}
                    onClick={() => setCheckedWarmup((prev) => ({ ...prev, [step.name]: !prev[step.name] }))}
                  >
                    <span className="set-row__num">{index + 1}</span>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <strong>{step.name}</strong>
                        <span className="pill pill--soft" style={{ fontSize: '0.75rem', padding: '4px 8px' }}>
                          {step.duration}
                        </span>
                      </div>
                      <p style={{ margin: '4px 0 0', fontSize: '0.875rem', opacity: 0.78, lineHeight: 1.4 }}>{step.detail}</p>
                    </div>
                    <button
                      type="button"
                      className={`set-check ${isChecked ? 'is-done' : ''}`}
                      onClick={(event) => {
                        event.stopPropagation()
                        setCheckedWarmup((prev) => ({ ...prev, [step.name]: !prev[step.name] }))
                      }}
                      aria-label={`Marcar ${step.name} como completado`}
                      aria-pressed={isChecked}
                    >
                      <Check size={16} strokeWidth={3} aria-hidden="true" />
                    </button>
                  </div>
                )
              })}
            </div>

            <div className="sets-card__head" style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border, rgba(255,255,255,0.08))' }}>
              <div>
                <h2 style={{ fontSize: '1.0625rem' }}>Preparación específica</h2>
                <p>2–4 min · repeticiones de práctica (no cuentan como serie)</p>
              </div>
              <span className="pill pill--soft">
                {prepCheckedCount}/{PREP_STEPS.length}
              </span>
            </div>
            <div className="set-rows">
              {PREP_STEPS.map((step, index) => {
                const key = `prep:${step.name}`
                const isChecked = Boolean(checkedWarmup[key])
                return (
                  <div
                    key={key}
                    className={`set-row ${isChecked ? 'is-done' : ''}`}
                    style={{ gridTemplateColumns: '28px 1fr auto', gap: '12px', alignItems: 'center', cursor: 'pointer' }}
                    onClick={() => setCheckedWarmup((prev) => ({ ...prev, [key]: !prev[key] }))}
                  >
                    <span className="set-row__num">{index + 1}</span>
                    <div>
                      <strong>{step.name}</strong>
                      <p style={{ margin: '4px 0 0', fontSize: '0.875rem', opacity: 0.78 }}>{step.detail}</p>
                    </div>
                    <button
                      type="button"
                      className={`set-check ${isChecked ? 'is-done' : ''}`}
                      onClick={(event) => {
                        event.stopPropagation()
                        setCheckedWarmup((prev) => ({ ...prev, [key]: !prev[key] }))
                      }}
                      aria-label={`Marcar ${step.name} como completado`}
                      aria-pressed={isChecked}
                    >
                      <Check size={16} strokeWidth={3} aria-hidden="true" />
                    </button>
                  </div>
                )
              })}
            </div>

            <button
              type="button"
              className="btn btn--primary btn--lg btn--block"
              style={{ marginTop: '18px' }}
              onClick={() => {
                setWarmupDone(true)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              <Play size={18} fill="currentColor" aria-hidden="true" />
              Empezar ejercicios (1/{exercises.length})
            </button>
          </section>
        ) : (
        <>
        <section className="workout-hero">
          <div className="workout-hero__art">
            <ExerciseImage exercise={exercise} />
          </div>
          <div className="workout-hero__body">
            <div className="badge-row">
              <span className="badge badge--equipment">{EQUIPMENT[exercise.equipment].label}</span>
              <span className="badge badge--soft">{MUSCLES[exercise.primary].label}</span>
            </div>
            <h1>{exercise.name}</h1>
            <div className="workout-targets">
              <span className="pill pill--soft">{formatTarget(exercise)}</span>
              <span className="pill pill--soft">
                <Clock size={13} aria-hidden="true" />
                Descanso {formatRest(exercise.target.restSec)}
              </span>
            </div>
            <button type="button" className="text-link workout-guide-link" onClick={() => setGuideOpen(true)}>
              <BookOpen size={16} aria-hidden="true" />
              Ver técnica y consejos
            </button>
          </div>
        </section>

        {exercise.video && (
          <section aria-labelledby="workout-video-title">
            <h2 id="workout-video-title" className="section-label">
              Vídeo demostrativo
            </h2>
            <ExerciseVideo
              key={exercise.id}
              exercise={exercise}
              poster={<ExerciseArt art={exercise.art} name={exercise.name} />}
              showNote={false}
            />
          </section>
        )}

        <div className={`coach-note coach-note--${progression.status}`}>
          <TrendingUp size={18} aria-hidden="true" />
          <p>
            <strong>{progression.action}.</strong> {progression.headline}.
            {previous && (
              <span className="coach-note__prev">
                Última vez: {formatSetsGrouped(exercise, previous.sets)}
              </span>
            )}
          </p>
          <button type="button" className="coach-note__more" onClick={() => setGuideOpen(true)} aria-label="Ver detalle de la progresión">
            <Info size={16} />
          </button>
        </div>

        <section className="sets-card" aria-labelledby="sets-title">
          <div className="sets-card__head">
            <div>
              <h2 id="sets-title">{exercise.name}</h2>
              <p>
                {isBodyweight ? 'Peso corporal · ' : `${LOAD_TYPES[exercise.loadType]} · máx. ${formatWeight(maxWeight)} kg · `}
                Series objetivo: {exercise.target.sets}
              </p>
            </div>
          </div>
          <div className="set-head" aria-hidden="true">
            <span>Serie</span>
            <span>{weightLabel}</span>
            <span>{unitLabel}</span>
            <span />
          </div>
          <div className="set-rows">
            {entry.sets.map((set, setIndex) => (
              <div
                key={setIndex}
                ref={(node) => {
                  setRowRefs.current[setIndex] = node
                }}
                className={`set-row ${set.done ? 'is-done' : ''}`}
              >
                <span className="set-row__num">{setIndex + 1}</span>
                {isBodyweight ? (
                  <span className="set-row__bodyweight">Corporal</span>
                ) : (
                  <>
                    <span className="set-row__label set-row__label--weight" aria-hidden="true">
                      Peso
                    </span>
                    <NumberField
                      value={set.weight}
                      onChange={(value) => updateSet(currentIndex, setIndex, { weight: value })}
                      step={0.5}
                      min={0}
                      max={maxWeight}
                      decimals={1}
                      label={`Peso de la serie ${setIndex + 1} en kilogramos`}
                      disabled={set.done}
                    />
                  </>
                )}
                <span className="set-row__label set-row__label--reps" aria-hidden="true">
                  {unitLabel}
                </span>
                <NumberField
                  value={set.reps}
                  onChange={(value) => updateSet(currentIndex, setIndex, { reps: value })}
                  step={exercise.target.unit === 'seg' ? 5 : 1}
                  min={0}
                  max={exercise.target.unit === 'seg' ? 600 : 200}
                  decimals={0}
                  label={`${exercise.target.unit === 'seg' ? 'Segundos' : 'Repeticiones'} de la serie ${setIndex + 1}`}
                  disabled={set.done}
                />
                <button
                  type="button"
                  className={`set-check ${set.done ? 'is-done' : ''}`}
                  onClick={() => handleToggle(setIndex)}
                  aria-pressed={set.done}
                  aria-label={set.done ? `Desmarcar serie ${setIndex + 1}` : `Marcar serie ${setIndex + 1} como completada`}
                >
                  <Check size={20} strokeWidth={3} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
          <div className="sets-card__foot">
            {canAddSet && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => addSet(currentIndex)}>
                <Plus size={15} aria-hidden="true" />
                Añadir serie
              </button>
            )}
            {entry.sets.length > exercise.target.sets && !entry.sets[entry.sets.length - 1].done && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => removeLastSet(currentIndex)}>
                <X size={15} aria-hidden="true" />
                Quitar última
              </button>
            )}
            <span className="sets-card__hint">
              {entry.sets.length > exercise.target.sets ? `Serie extra: ${entry.sets.length - exercise.target.sets}` : 'Marca ✓ al terminar cada serie'}
            </span>
          </div>
        </section>

        <div className="workout-tip">
          <Info size={16} aria-hidden="true" />
          <p>
            {progression.historyCount === 0
              ? 'Primera vez con este ejercicio: prioriza técnica y recorrido completo. Puedes ajustar peso y repeticiones antes de marcar la serie.'
              : progression.detail}
          </p>
        </div>
        </>
        )}
      </main>

      {activeSession.rest && !isPaused && (
        <div className="rest-dock">
          <RestTimer
            key={`${activeSession.rest.endsAt ?? 'x'}-${activeSession.rest.durationSec}`}
            rest={activeSession.rest}
            preferences={preferences}
            onAdjust={adjustRest}
            onSkip={skipRest}
          />
        </div>
      )}

      <footer className="workout-footer">
        <button type="button" className="btn btn--secondary" disabled={currentIndex === 0} onClick={() => handleGoTo(currentIndex - 1)}>
          Anterior
        </button>
        {currentIndex < exercises.length - 1 ? (
          <button type="button" className="btn btn--primary" onClick={() => handleGoTo(currentIndex + 1)}>
            Siguiente
          </button>
        ) : (
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              setFinishError('')
              setFinishOpen(true)
            }}
          >
            <Flag size={17} aria-hidden="true" />
            Finalizar sesión
          </button>
        )}
      </footer>

      {isPaused && (
        <div className="pause-screen" role="dialog" aria-modal="true" aria-labelledby="pause-title">
          <div className="pause-card">
            <span className="pause-card__icon" aria-hidden="true">
              <Pause size={26} fill="currentColor" />
            </span>
            <p className="eyebrow">{routine.name}</p>
            <h2 id="pause-title">Sesión en pausa</h2>
            <p className="pause-card__text">Tu progreso está guardado. El cronómetro y el descanso están detenidos.</p>
            <div className="pause-card__stats">
              <div>
                <strong>{doneSets}/{totalSets}</strong>
                <span>series</span>
              </div>
              <div>
                <strong>{formatClock(elapsedSec)}</strong>
                <span>tiempo</span>
              </div>
              <div>
                <strong>{formatNumber(volume)} kg</strong>
                <span>volumen</span>
              </div>
            </div>
            <button type="button" className="btn btn--primary btn--lg btn--block" onClick={resumeSession} data-autofocus>
              <Play size={18} fill="currentColor" aria-hidden="true" />
              Reanudar sesión
            </button>
            <button type="button" className="btn btn--secondary btn--block" onClick={handleExitPaused}>
              Salir y guardar para después
            </button>
            <div className="pause-card__links">
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  setFinishError('')
                  setFinishOpen(true)
                }}
              >
                <Flag size={15} aria-hidden="true" />
                Finalizar sesión
              </button>
              <button type="button" className="text-link text-link--danger" onClick={() => setDiscardOpen(true)}>
                Descartar sesión
              </button>
            </div>
          </div>
        </div>
      )}

      <Modal
        open={finishOpen}
        onClose={() => setFinishOpen(false)}
        title="¿Finalizar la sesión?"
        eyebrow={`${routine.name} · ${routine.title}`}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setFinishOpen(false)}>
              Seguir entrenando
            </button>
            <button type="button" className="btn btn--primary" onClick={handleFinish} disabled={doneSets === 0}>
              <Flag size={17} aria-hidden="true" />
              Finalizar y guardar
            </button>
          </>
        }
      >
        <div className="finish-summary">
          <div>
            <strong>
              {doneSets}
              <small>/{totalSets}</small>
            </strong>
            <span>Series completadas</span>
          </div>
          <div>
            <strong>{formatNumber(volume)} kg</strong>
            <span>Volumen</span>
          </div>
          <div>
            <strong>{formatClock(elapsedSec)}</strong>
            <span>Duración</span>
          </div>
        </div>
        <p className="modal-text">
          Se guardarán las series marcadas como completadas ({completedExercises} de {exercises.length} ejercicios completados). Las series sin marcar no se registrarán.
        </p>
        {doneSets === 0 && (
          <p className="form-error" role="alert">
            {finishError || 'Aún no has completado ninguna serie. Marca al menos una para poder guardar la sesión.'}
          </p>
        )}
      </Modal>

      <Modal
        open={discardOpen}
        onClose={() => setDiscardOpen(false)}
        title="¿Descartar la sesión?"
        eyebrow="Esta acción no se puede deshacer"
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setDiscardOpen(false)}>
              Cancelar
            </button>
            <button type="button" className="btn btn--danger" onClick={handleDiscard}>
              Sí, descartar
            </button>
          </>
        }
      >
        <p className="modal-text">
          {doneSets > 0
            ? `Se perderán las ${doneSets} ${doneSets === 1 ? 'serie ya completada' : 'series ya completadas'} y no se guardará ningún registro de esta sesión.`
            : 'No se guardará ningún registro de esta sesión.'}
        </p>
      </Modal>

      <Modal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title={exercise.name}
        eyebrow={`${formatTarget(exercise)} · Técnica`}
        sheet
        size="lg"
      >
        <ExerciseGuide exercise={exercise} hideName onNavigate={() => setGuideOpen(false)} />
      </Modal>
    </div>
  )
}
