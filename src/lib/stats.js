import { getExercise, MUSCLES } from '../data/exercises.js'
import { getNextRoutineId, getRoutine, MAIN_ROUTINE_ID } from '../data/routines.js'
import { addDays, daysBetween, startOfDay, startOfWeek } from './dates.js'

export function sortSessionsDesc(sessions) {
  return [...sessions].sort((a, b) => new Date(b.finishedAt) - new Date(a.finishedAt))
}

export function sortSessionsAsc(sessions) {
  return [...sessions].sort((a, b) => new Date(a.finishedAt) - new Date(b.finishedAt))
}

export function completedSets(sessionExercise) {
  return (sessionExercise?.sets || []).filter((set) => set.done !== false)
}

export function allWorkingSets(session) {
  return (session.exercises || []).flatMap((exercise) => completedSets(exercise))
}

export function sessionVolume(session) {
  return Math.round(allWorkingSets(session).reduce((total, set) => total + (Number(set.weight) || 0) * (Number(set.reps) || 0), 0))
}

export function sessionReps(session) {
  return allWorkingSets(session).reduce((total, set) => total + (Number(set.reps) || 0), 0)
}

export function sessionSetCount(session) {
  return allWorkingSets(session).length
}

export function sessionDurationSec(session) {
  if (typeof session.durationSec === 'number') return session.durationSec
  return Math.max(0, Math.round((new Date(session.finishedAt) - new Date(session.startedAt)) / 1000))
}

export function getSummaryStats(sessions, now = new Date(), weeklyGoal = 3) {
  const totalSessions = sessions.length
  const totalVolume = sessions.reduce((total, session) => total + sessionVolume(session), 0)
  const totalSets = sessions.reduce((total, session) => total + sessionSetCount(session), 0)
  const totalTimeSec = sessions.reduce((total, session) => total + sessionDurationSec(session), 0)
  return { totalSessions, totalVolume, totalSets, totalTimeSec, week: getWeekProgress(sessions, now, weeklyGoal) }
}

export function getWeekProgress(sessions, now = new Date(), weeklyGoal = 3) {
  const goal = weeklyGoal === 4 ? 4 : 3
  const weekStart = startOfWeek(now)
  const weekEnd = addDays(weekStart, 7)
  const inWeek = sessions.filter((session) => {
    const date = new Date(session.finishedAt)
    return date >= weekStart && date < weekEnd
  })
  return { count: inWeek.length, goal, remaining: Math.max(0, goal - inWeek.length) }
}

/** Sesiones y volumen agrupados por semana (lunes a domingo), de más antigua a más reciente. */
export function getWeeklySeries(sessions, now = new Date(), weeks = 6) {
  const currentWeekStart = startOfWeek(now)
  const result = []
  for (let i = weeks - 1; i >= 0; i -= 1) {
    const weekStart = addDays(currentWeekStart, -7 * i)
    const weekEnd = addDays(weekStart, 7)
    const inWeek = sessions.filter((session) => {
      const date = new Date(session.finishedAt)
      return date >= weekStart && date < weekEnd
    })
    result.push({
      weekStart,
      label: `${weekStart.getDate()} ${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][weekStart.getMonth()]}`,
      sessions: inWeek.length,
      volume: inWeek.reduce((total, session) => total + sessionVolume(session), 0)
    })
  }
  return result
}

/**
 * Decide si hoy toca entrenar o descansar.
 * Regla: nunca dos sesiones el mismo día ni en días consecutivos.
 * Devuelve `nextDate` (inicio del día en que se puede volver a entrenar) y `daysUntil`.
 */
export function getTrainingSchedule(sessions, now = new Date()) {
  const ordered = sortSessionsDesc(sessions)
  const last = ordered[0] || null
  const today = startOfDay(now)
  // Plan actual: una sola rutina Full Body. Las sesiones antiguas (A/B/C) no cambian la recomendación.
  const nextRoutineId = last ? getNextRoutineId(last.routineId) : MAIN_ROUTINE_ID

  if (!last) {
    return {
      lastSession: null,
      nextRoutineId,
      nextDate: today,
      daysUntil: 0,
      canTrain: true,
      isRestDay: false,
      nextRoutine: getRoutine(nextRoutineId)
    }
  }

  const lastDay = startOfDay(last.finishedAt)
  const earliest = addDays(lastDay, 2)
  const canTrain = daysBetween(today, earliest) <= 0
  const nextDate = canTrain ? today : earliest
  return {
    lastSession: last,
    nextRoutineId,
    nextDate,
    daysUntil: canTrain ? 0 : daysBetween(today, earliest),
    canTrain,
    isRestDay: !canTrain,
    nextRoutine: getRoutine(nextRoutineId)
  }
}

/** Historial de un ejercicio, de más antiguo a más reciente. Solo incluye sesiones con series completadas. */
export function getExerciseHistory(sessions, exerciseId) {
  return sortSessionsAsc(sessions)
    .map((session) => {
      const entry = (session.exercises || []).find((exercise) => exercise.exerciseId === exerciseId)
      const sets = completedSets(entry).filter((set) => Number(set.reps) > 0)
      return { session, sets }
    })
    .filter(({ sets }) => sets.length > 0)
    .map(({ session, sets }) => ({
      sessionId: session.id,
      date: session.finishedAt,
      routineId: session.routineId,
      sets,
      workingWeight: getWorkingWeight(sets),
      bestSet: getBestSet(sets)
    }))
}

export function getWorkingWeight(sets) {
  if (!sets.length) return 0
  const counts = new Map()
  for (const set of sets) {
    const weight = Number(set.weight) || 0
    const key = weight.toFixed(2)
    counts.set(key, (counts.get(key) || 0) + 1)
  }
  let bestKey = null
  let bestCount = -1
  for (const [key, count] of counts) {
    if (count >= bestCount) {
      bestKey = key
      bestCount = count
    }
  }
  return Number(bestKey)
}

export function getBestSet(sets) {
  if (!sets.length) return null
  return [...sets].sort((a, b) => {
    const weightDiff = (Number(b.weight) || 0) - (Number(a.weight) || 0)
    if (weightDiff !== 0) return weightDiff
    return (Number(b.reps) || 0) - (Number(a.reps) || 0)
  })[0]
}

export function getExerciseRecord(exercise, sessions) {
  const history = getExerciseHistory(sessions, exercise.id)
  if (!history.length) return null
  let record = null
  for (const entry of history) {
    for (const set of entry.sets) {
      if (!record) {
        record = { ...set, date: entry.date, sessionId: entry.sessionId }
        continue
      }
      const better =
        (Number(set.weight) || 0) > (Number(record.weight) || 0) ||
        ((Number(set.weight) || 0) === (Number(record.weight) || 0) &&
          (Number(set.reps) || 0) > (Number(record.reps) || 0))
      if (better) record = { ...set, date: entry.date, sessionId: entry.sessionId }
    }
  }
  return record
}

/** Récords personales de todos los ejercicios con historial. */
export function getPersonalRecords(sessions) {
  const records = []
  const seen = new Set()
  for (const session of sortSessionsDesc(sessions)) {
    for (const exerciseEntry of session.exercises || []) {
      const exerciseId = exerciseEntry.exerciseId
      if (seen.has(exerciseId)) continue
      const exercise = getExercise(exerciseId)
      if (!exercise) continue
      const record = getExerciseRecord(exercise, sessions)
      if (!record) continue
      seen.add(exerciseId)
      records.push({ exercise, record })
    }
  }
  return records
}

/** Progreso por ejercicio: última sesión, mejor marca y variación frente a la anterior. */
export function getExerciseProgressList(sessions) {
  const map = new Map()
  for (const session of sortSessionsAsc(sessions)) {
    for (const entry of session.exercises || []) {
      const sets = completedSets(entry).filter((set) => Number(set.reps) > 0)
      if (!sets.length) continue
      const exercise = getExercise(entry.exerciseId)
      if (!exercise) continue
      if (!map.has(exercise.id)) map.set(exercise.id, { exercise, history: [] })
      map.get(exercise.id).history.push({
        sessionId: session.id,
        date: session.finishedAt,
        sets,
        workingWeight: getWorkingWeight(sets),
        bestSet: getBestSet(sets),
        volume: sets.reduce((total, set) => total + (Number(set.weight) || 0) * (Number(set.reps) || 0), 0)
      })
    }
  }
  return [...map.values()]
    .map(({ exercise, history }) => {
      const last = history[history.length - 1]
      const previous = history[history.length - 2] || null
      const record = getExerciseRecord(exercise, sessions)
      let deltaLabel = 'Primera vez'
      let direction = 'neutral'
      if (previous) {
        const diff = (Number(last.bestSet.weight) || 0) - (Number(previous.bestSet.weight) || 0)
        const repsDiff = (Number(last.bestSet.reps) || 0) - (Number(previous.bestSet.reps) || 0)
        if (diff > 0) {
          deltaLabel = `${formatWeightShort(diff)} kg`
          direction = 'up'
        } else if (diff === 0 && repsDiff > 0) {
          deltaLabel = `+${repsDiff} ${exercise.target.unit === 'seg' ? 's' : 'reps'}`
          direction = 'up'
        } else if (diff === 0 && repsDiff === 0) {
          deltaLabel = 'Sin cambios'
        } else if (diff < 0) {
          deltaLabel = `${formatWeightShort(diff)} kg`
          direction = 'down'
        } else {
          deltaLabel = `${repsDiff} ${exercise.target.unit === 'seg' ? 's' : 'reps'}`
          direction = 'down'
        }
      }
      return { exercise, history, last, previous, record, deltaLabel, direction, sessionsCount: history.length }
    })
    .sort((a, b) => {
      const aMuscle = MUSCLES[a.exercise.primary]?.label || ''
      const bMuscle = MUSCLES[b.exercise.primary]?.label || ''
      return aMuscle.localeCompare(bMuscle, 'es') || a.exercise.name.localeCompare(b.exercise.name, 'es')
    })
}

export function formatWeightShort(value) {
  const n = Number(value) || 0
  const rounded = Number.isInteger(n) ? String(n) : n.toFixed(1).replace('.', ',')
  return n > 0 ? `+${rounded}` : rounded
}

/** Series de un ejercicio para el gráfico: mejor serie de cada sesión. */
export function getExerciseChartSeries(history) {
  return history.map((entry) => ({
    label: entry.date,
    weight: Number(entry.bestSet?.weight) || 0,
    reps: Number(entry.bestSet?.reps) || 0,
    volume: entry.sets.reduce((total, set) => total + (Number(set.weight) || 0) * (Number(set.reps) || 0), 0)
  }))
}
