import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  BarChart3,
  Calendar,
  ChartColumn,
  ChartLine,
  ChevronRight,
  Clock,
  Dumbbell,
  History,
  Info,
  ListChecks,
  Play,
  Scale,
  Trophy
} from 'lucide-react'
import Modal from '../components/Modal.jsx'
import { ProgressLineChart, WeeklyBarChart } from '../components/Charts.jsx'
import { MAIN_ROUTINE_ID, getRoutine } from '../data/routines.js'
import { useApp } from '../context/AppContext.jsx'
import { formatDuration, formatNumber, formatShortDate, formatWeight } from '../lib/dates.js'
import { getWeightDelta } from '../lib/profile.js'
import { formatRest, formatSetsGrouped, formatTarget } from '../lib/format.js'
import { getProgression } from '../lib/progression.js'
import {
  getExerciseChartSeries,
  getExerciseHistory,
  getExerciseProgressList,
  getPersonalRecords,
  getSummaryStats,
  getWeeklySeries,
  sessionDurationSec,
  sessionSetCount,
  sessionVolume,
  sortSessionsDesc
} from '../lib/stats.js'

const TABS = [
  { id: 'resumen', label: 'Resumen', icon: BarChart3 },
  { id: 'ejercicios', label: 'Ejercicios', icon: Dumbbell },
  { id: 'historial', label: 'Historial', icon: History }
]

function recordLabel(exercise, record) {
  if (!record) return '—'
  if (exercise.loadType === 'bodyweight' || !Number(record.weight)) {
    return `${record.reps} ${exercise.target.unit === 'seg' ? 's' : 'reps'}`
  }
  return `${formatWeight(record.weight)} kg × ${record.reps} reps`
}

function chartUnit(exercise) {
  return exercise.loadType === 'bodyweight' ? (exercise.target.unit === 'seg' ? 'seg' : 'reps') : 'kg'
}

function chartValue(exercise, entry) {
  if (exercise.loadType === 'bodyweight') return Number(entry.bestSet?.reps) || 0
  return Number(entry.workingWeight) || 0
}

export default function Progress() {
  const { sessions, limits, activeSession, profile, weightLog, startSession, notify } = useApp()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const tab = TABS.some((item) => item.id === tabParam) ? tabParam : 'resumen'
  const [chartMetric, setChartMetric] = useState('sessions')

  function setTab(id) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      if (id === 'resumen') next.delete('tab')
      else next.set('tab', id)
      return next
    })
  }
  const [selectedExerciseId, setSelectedExerciseId] = useState(null)
  const mainRoutine = getRoutine(MAIN_ROUTINE_ID)
  const weightDelta = getWeightDelta(profile)

  const now = new Date()
  const summary = getSummaryStats(sessions, now, profile.frequency)
  const weekly = useMemo(() => getWeeklySeries(sessions, now, 6), [sessions, now.getTime()])
  const progressList = useMemo(() => getExerciseProgressList(sessions), [sessions])
  const records = useMemo(
    () => getPersonalRecords(sessions).sort((a, b) => new Date(b.record.date) - new Date(a.record.date)),
    [sessions]
  )
  const orderedSessions = useMemo(() => sortSessionsDesc(sessions), [sessions])
  const selected = selectedExerciseId ? progressList.find((item) => item.exercise.id === selectedExerciseId) : null

  function startFirstRoutine() {
    if (activeSession) {
      notify('Tienes una sesión en curso. Continúala para registrarla.')
      navigate('/entrenar')
      return
    }
    const id = startSession(MAIN_ROUTINE_ID)
    if (id) navigate('/entrenar')
  }

  if (sessions.length === 0) {
    return (
      <div className="page">
        <div className="page-heading">
          <p className="eyebrow">Tu evolución</p>
          <h1>Progreso</h1>
        </div>
        <div className="empty-state empty-state--card">
          <span className="empty-state__icon">
            <ChartColumn size={26} aria-hidden="true" />
          </span>
          <h2>Aún no hay entrenamientos</h2>
          <p>
            Cuando termines tu primera sesión verás aquí tu historial, gráficos de evolución, comparativas y récords personales.
          </p>
          <button type="button" className="btn btn--primary btn--lg" onClick={startFirstRoutine}>
            <Play size={18} fill="currentColor" aria-hidden="true" />
            Empezar {mainRoutine?.name || 'Full Body'}
          </button>
        </div>
        <div className="info-card">
          <Info size={19} aria-hidden="true" />
          <div>
            <strong>¿Qué se guarda?</strong>
            <p>Las series que completes con su peso y repeticiones. Todo queda en este dispositivo y puedes exportarlo desde Ajustes.</p>
          </div>
        </div>
        <Link to="/perfil" className="alt-card profile-link-card">
          <span className="profile-link-card__icon" aria-hidden="true">
            <Scale size={20} />
          </span>
          <div className="profile-link-card__text">
            <span className="alt-card__eyebrow">Peso corporal · {formatWeight(profile.weightKg)} kg</span>
            <strong>Tu perfil y tu evolución de peso</strong>
          </div>
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      </div>
    )
  }

  const selectedHistory = selected ? getExerciseHistory(sessions, selected.exercise.id) : []
  const selectedChart = selected
    ? selectedHistory.map((entry) => ({
        label: formatShortDate(entry.date),
        value: chartValue(selected.exercise, entry)
      }))
    : []
  const selectedProgression = selected ? getProgression(selected.exercise, sessions, limits) : null

  return (
    <div className="page">
      <div className="page-heading">
        <p className="eyebrow">Tu evolución</p>
        <h1>Progreso</h1>
        <p className="page-heading__sub">Cada serie cuenta. Revisa tu constancia, cómo evolucionan tus ejercicios y tus mejores marcas.</p>
      </div>

      <div className="tabs" role="tablist" aria-label="Secciones de progreso">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            className={`tabs__item ${tab === id ? 'is-active' : ''}`}
            onClick={() => setTab(id)}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'resumen' && (
        <div role="tabpanel" id="panel-resumen" aria-labelledby="tab-resumen" className="tab-panel">
          <div className="stat-grid stat-grid--four">
            <div className="stat-card">
              <div className="stat-card__icon">
                <ListChecks size={18} aria-hidden="true" />
              </div>
              <span className="stat-card__label">Sesiones</span>
              <strong className="stat-card__value">{summary.totalSessions}</strong>
              <span className="stat-card__hint">{summary.totalSets} {summary.totalSets === 1 ? 'serie completada' : 'series completadas'}</span>
            </div>
            <div className="stat-card">
              <div className="stat-card__icon">
                <ChartColumn size={18} aria-hidden="true" />
              </div>
              <span className="stat-card__label">Volumen total</span>
              <strong className="stat-card__value">
                {formatNumber(summary.totalVolume)}
                <small> kg</small>
              </strong>
              <span className="stat-card__hint">Peso × repeticiones</span>
            </div>
            <div className="stat-card">
              <div className="stat-card__icon">
                <Clock size={18} aria-hidden="true" />
              </div>
              <span className="stat-card__label">Tiempo</span>
              <strong className="stat-card__value stat-card__value--sm">{formatDuration(summary.totalTimeSec)}</strong>
              <span className="stat-card__hint">Entrenando</span>
            </div>
            <div className="stat-card stat-card--week">
              <div className="stat-card__icon">
                <Calendar size={18} aria-hidden="true" />
              </div>
              <span className="stat-card__label">Esta semana</span>
              <strong className="stat-card__value">
                {summary.week.count}
                <small> / {summary.week.goal}</small>
              </strong>
              <div className="progress-line progress-line--sm" aria-hidden="true">
                <span style={{ '--progress': Math.min(1, summary.week.count / summary.week.goal) }} />
              </div>
              <span className="stat-card__hint">
                {summary.week.remaining === 0 ? '¡Meta completada!' : summary.week.remaining === 1 ? 'Falta 1 sesión' : `Faltan ${summary.week.remaining} sesiones`}
              </span>
            </div>
          </div>

          <section className="panel-card" aria-labelledby="weekly-chart-title">
            <div className="panel-card__head">
              <div>
                <p className="eyebrow">Últimas 6 semanas</p>
                <h2 id="weekly-chart-title">Constancia semanal</h2>
              </div>
              <div className="segmented" role="group" aria-label="Métrica del gráfico">
                <button type="button" className={chartMetric === 'sessions' ? 'is-active' : ''} aria-pressed={chartMetric === 'sessions'} onClick={() => setChartMetric('sessions')}>
                  Sesiones
                </button>
                <button type="button" className={chartMetric === 'volume' ? 'is-active' : ''} aria-pressed={chartMetric === 'volume'} onClick={() => setChartMetric('volume')}>
                  Volumen
                </button>
              </div>
            </div>
            <WeeklyBarChart data={weekly} metric={chartMetric} goal={summary.week.goal} />
            <p className="panel-card__note">
              {chartMetric === 'sessions'
                ? `Meta orientativa: ${summary.week.goal} sesiones por semana de Full Body en días no consecutivos. La constancia importa más que la perfección.`
                : 'Volumen = peso levantado × repeticiones completadas. No incluye el peso de tu cuerpo.'}
            </p>
          </section>

          <Link to="/perfil" className="alt-card profile-link-card">
            <span className="profile-link-card__icon" aria-hidden="true">
              <Scale size={20} />
            </span>
            <div className="profile-link-card__text">
              <span className="alt-card__eyebrow">
                Peso corporal · {weightLog.length} {weightLog.length === 1 ? 'medición registrada' : 'mediciones registradas'}
              </span>
              <strong>
                {formatWeight(profile.weightKg)} kg
                {weightDelta !== 0 ? ` · ${weightDelta > 0 ? '+' : ''}${formatWeight(weightDelta)} kg desde el inicio` : ' · igual que al inicio'}
              </strong>
            </div>
            <ChevronRight size={18} aria-hidden="true" />
          </Link>

          <section className="section" aria-labelledby="records-title">
            <div className="section__head">
              <h2 id="records-title">Récords personales</h2>
              <span className="section__hint">{records.length} {records.length === 1 ? 'ejercicio' : 'ejercicios'}</span>
            </div>
            <div className="list-card">
              {records.map(({ exercise, record }) => (
                <div key={exercise.id} className="record-row">
                  <span className="record-row__icon">
                    <Trophy size={18} aria-hidden="true" />
                  </span>
                  <div className="record-row__main">
                    <strong>{exercise.name}</strong>
                    <span>{formatShortDate(record.date)}</span>
                  </div>
                  <strong className="record-row__value">{recordLabel(exercise, record)}</strong>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'ejercicios' && (
        <div role="tabpanel" id="panel-ejercicios" aria-labelledby="tab-ejercicios" className="tab-panel">
          <p className="tab-panel__intro">Toca un ejercicio para ver su gráfico de evolución, tu historial y la recomendación de progresión.</p>
          <div className="list-card">
            {progressList.map((item) => (
              <button key={item.exercise.id} type="button" className="progress-row" onClick={() => setSelectedExerciseId(item.exercise.id)}>
                <div className="progress-row__main">
                  <strong>{item.exercise.name}</strong>
                  <span>
                    {item.sessionsCount} {item.sessionsCount === 1 ? 'sesión' : 'sesiones'} · Mejor: {recordLabel(item.exercise, item.record)}
                  </span>
                </div>
                <div className="progress-row__side">
                  <span className={`delta delta--${item.direction}`}>{item.deltaLabel}</span>
                  <ChevronRight size={18} aria-hidden="true" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'historial' && (
        <div role="tabpanel" id="panel-historial" aria-labelledby="tab-historial" className="tab-panel">
          <p className="tab-panel__intro">
            {orderedSessions.length === 1 ? '1 sesión guardada' : `${orderedSessions.length} sesiones guardadas`}. Toca una para ver el detalle de series y pesos.
          </p>
          <div className="list-card">
            {orderedSessions.map((session) => (
              <Link key={session.id} to={`/historial/${session.id}`} className="history-row">
                <span className={`routine-dot routine-tone--${session.routineId}`}>{session.routineId === 'FB' ? 'FB' : session.routineId}</span>
                <div className="history-row__main">
                  <strong>{getRoutine(session.routineId)?.name || `Rutina ${session.routineId}`}</strong>
                  <span>{formatShortDate(session.finishedAt)} · {formatDuration(sessionDurationSec(session))}</span>
                </div>
                <div className="history-row__side">
                  <strong>{formatNumber(sessionVolume(session))} kg</strong>
                  <span>{sessionSetCount(session)} {sessionSetCount(session) === 1 ? 'serie' : 'series'}</span>
                </div>
                <ChevronRight size={17} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedExerciseId(null)}
        title={selected?.exercise.name}
        eyebrow={selected ? `${formatTarget(selected.exercise)} · ${formatRest(selected.exercise.target.restSec)} de descanso` : ''}
        sheet
        size="lg"
        footer={
          selected && (
            <>
              <button type="button" className="btn btn--ghost" onClick={() => setSelectedExerciseId(null)}>
                Cerrar
              </button>
              <Link to={`/biblioteca/${selected.exercise.id}`} className="btn btn--primary" onClick={() => setSelectedExerciseId(null)}>
                Ver técnica
              </Link>
            </>
          )
        }
      >
        {selected && (
          <div className="progress-detail">
            <div className="chart-card">
              <div className="chart-card__head">
                <div>
                  <p className="eyebrow">Mejor serie por sesión</p>
                  <h3>{chartUnit(selected.exercise) === 'kg' ? 'Peso levantado' : selected.exercise.target.unit === 'seg' ? 'Tiempo mantenido' : 'Repeticiones'}</h3>
                </div>
              </div>
              <ProgressLineChart points={selectedChart} unit={chartUnit(selected.exercise)} />
            </div>

            {selectedProgression && (
              <div className={`progress-card progress-card--${selectedProgression.status}`}>
                <div className="progress-card__head">
                  <span className="progress-card__icon">
                    <ChartLine size={17} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="progress-card__eyebrow">Tu progresión</p>
                    <h3>{selectedProgression.headline}</h3>
                  </div>
                </div>
                <p className="progress-card__detail">{selectedProgression.detail}</p>
                <div className="progress-card__foot">
                  <span className="pill pill--accent">{selectedProgression.action}</span>
                </div>
              </div>
            )}

            <section aria-labelledby="detalle-historial-title">
              <h3 id="detalle-historial-title" className="section-label">
                Historial del ejercicio
              </h3>
              <ul className="mini-history mini-history--full">
                {[...selectedHistory].reverse().map((entry) => (
                  <li key={entry.sessionId}>
                    <div>
                      <strong>{formatShortDate(entry.date)}</strong>
                      <span>{getRoutine(entry.routineId)?.name || `Rutina ${entry.routineId}`}</span>
                    </div>
                    <p>{formatSetsGrouped(selected.exercise, entry.sets)}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </Modal>
    </div>
  )
}
