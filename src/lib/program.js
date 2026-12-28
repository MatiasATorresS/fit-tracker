import { MAIN_ROUTINE_ID, PROGRAM } from '../data/routines.js'

const DAY_MS = 24 * 60 * 60 * 1000

/** Lunes de la semana de una fecha, contado en días de calendario (sin efectos del cambio de hora). */
function weekStart(date) {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  return day - ((date.getDay() + 6) % 7) * DAY_MS
}

/**
 * Semana del programa de 6 semanas, contada desde la primera sesión Full Body.
 * Pasada la sexta semana se mantiene la frecuencia de la última.
 */
export function getProgramWeek(sessions, now = new Date()) {
  const starts = sessions
    .filter((session) => session.routineId === MAIN_ROUTINE_ID)
    .map((session) => new Date(session.startedAt).getTime())
  const first = starts.length ? new Date(Math.min(...starts)) : now
  const week = Math.max(1, Math.round((weekStart(now) - weekStart(first)) / (7 * DAY_MS)) + 1)
  const plan = PROGRAM[Math.min(week, PROGRAM.length) - 1]
  return { ...plan, week, finished: week > PROGRAM.length }
}
