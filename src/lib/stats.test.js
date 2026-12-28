import { describe, expect, it } from 'vitest'
import { getExercise } from '../data/exercises.js'
import { getNextRoutineId } from '../data/routines.js'
import {
  getExerciseHistory,
  getExerciseProgressList,
  getExerciseRecord,
  getPersonalRecords,
  getSummaryStats,
  getTrainingSchedule,
  getWeeklySeries,
  getWeekProgress,
  sessionVolume
} from './stats.js'

let seq = 0
function session({ routineId = 'A', date, exerciseId = 'db-ohp', sets = [{ weight: 4, reps: 10 }] }) {
  seq += 1
  const finished = new Date(date)
  const started = new Date(finished.getTime() - 40 * 60 * 1000)
  return {
    id: `s${seq}`,
    routineId,
    startedAt: started.toISOString(),
    finishedAt: finished.toISOString(),
    durationSec: 40 * 60,
    exercises: [{ exerciseId, sets: sets.map((set) => ({ ...set, done: true })) }]
  }
}

const at = (day, hour = 10) => new Date(2026, 0, day, hour, 0, 0)

describe('rutina principal y días de descanso', () => {
  it('sin sesiones recomienda Full Body y permite entrenar', () => {
    const schedule = getTrainingSchedule([], at(5))
    expect(schedule.nextRoutineId).toBe('FB')
    expect(schedule.canTrain).toBe(true)
    expect(schedule.isRestDay).toBe(false)
  })

  it('siempre recomienda Full Body, incluso después de una rutina antigua', () => {
    expect(getNextRoutineId(null)).toBe('FB')
    expect(getNextRoutineId('A')).toBe('FB')
    expect(getNextRoutineId('FB')).toBe('FB')
    expect(getNextRoutineId('C')).toBe('FB')
  })

  it('el mismo día de entrenamiento indica descanso y la próxima sesión en 2 días', () => {
    const sessions = [session({ date: at(5, 10) })]
    const schedule = getTrainingSchedule(sessions, at(5, 20))
    expect(schedule.isRestDay).toBe(true)
    expect(schedule.nextRoutineId).toBe('FB')
    expect(schedule.daysUntil).toBe(2)
    expect(schedule.nextDate.getDate()).toBe(7)
  })

  it('el día siguiente tampoco permite entrenar (nada de días consecutivos)', () => {
    const sessions = [session({ date: at(5, 10) })]
    const schedule = getTrainingSchedule(sessions, at(6, 9))
    expect(schedule.isRestDay).toBe(true)
    expect(schedule.daysUntil).toBe(1)
    expect(schedule.canTrain).toBe(false)
  })

  it('a los dos días vuelve a permitir entrenar con Full Body', () => {
    const sessions = [session({ routineId: 'C', date: at(5, 10) })]
    const schedule = getTrainingSchedule(sessions, at(7, 8))
    expect(schedule.canTrain).toBe(true)
    expect(schedule.isRestDay).toBe(false)
    expect(schedule.nextRoutineId).toBe('FB')
  })

  it('toma la sesión más reciente aunque el historial no esté ordenado', () => {
    const sessions = [session({ routineId: 'FB', date: at(1) }), session({ routineId: 'FB', date: at(5) })]
    const schedule = getTrainingSchedule(sessions, at(5, 20))
    expect(schedule.lastSession.finishedAt).toBe(at(5).toISOString())
    expect(schedule.daysUntil).toBe(2)
  })
})

describe('estadísticas y récords', () => {
  it('calcula volumen solo con series completadas', () => {
    const value = sessionVolume({
      exercises: [
        { exerciseId: 'db-ohp', sets: [{ weight: 4, reps: 10, done: false }, { weight: 4, reps: 8, done: true }, { weight: 6, reps: 5, done: true }] }
      ]
    })
    expect(value).toBe(62)
  })

  it('cuenta las sesiones de la semana natural (lunes a domingo)', () => {
    // 5 de enero de 2026 es lunes.
    const sessions = [session({ date: at(1, 10) }), session({ date: at(5, 10) }), session({ date: at(7, 10) })]
    expect(getWeekProgress(sessions, at(7, 20))).toEqual({ count: 2, goal: 3, remaining: 1 })
    expect(getWeekProgress(sessions, at(12, 9)).count).toBe(0)
  })

  it('la meta semanal por defecto es de 3 sesiones', () => {
    const sessions = [session({ date: at(5, 10) })]
    expect(getSummaryStats(sessions, at(7, 20)).week).toEqual({ count: 1, goal: 3, remaining: 2 })
  })

  it('resume sesiones, volumen, series y tiempo', () => {
    const sessions = [
      session({ date: at(5), sets: [{ weight: 4, reps: 10 }, { weight: 4, reps: 10 }] }),
      session({ routineId: 'B', date: at(7), exerciseId: 'goblet-squat', sets: [{ weight: 8, reps: 10 }, { weight: 8, reps: 8 }] })
    ]
    const summary = getSummaryStats(sessions, at(7, 20))
    expect(summary.totalSessions).toBe(2)
    expect(summary.totalSets).toBe(4)
    expect(summary.totalVolume).toBe(80 + 144)
    expect(summary.totalTimeSec).toBe(2 * 40 * 60)
    expect(summary.week.count).toBe(2)
  })

  it('agrupa el volumen por semana para el gráfico', () => {
    const sessions = [session({ date: at(5), sets: [{ weight: 4, reps: 10 }] }), session({ date: at(8), sets: [{ weight: 6, reps: 10 }] })]
    const series = getWeeklySeries(sessions, at(8, 20), 3)
    expect(series).toHaveLength(3)
    expect(series[2].sessions).toBe(2)
    expect(series[2].volume).toBe(100)
  })

  it('ignora ejercicios sin series completadas en el historial', () => {
    const s = session({ date: at(5) })
    s.exercises.push({ exerciseId: 'pushups', sets: [{ weight: 0, reps: 10, done: false }] })
    expect(getExerciseHistory([s], 'pushups')).toEqual([])
    expect(getExerciseHistory([s], 'db-ohp')).toHaveLength(1)
    expect(getExerciseHistory([s], 'db-ohp')[0].workingWeight).toBe(4)
  })

  it('calcula el récord personal por peso y, a igual peso, por repeticiones', () => {
    const sessions = [
      session({ date: at(5), sets: [{ weight: 4, reps: 10 }, { weight: 4, reps: 12 }] }),
      session({ date: at(7), sets: [{ weight: 5.5, reps: 8 }, { weight: 5.5, reps: 9 }] }),
      session({ date: at(9), sets: [{ weight: 5.5, reps: 8 }, { weight: 4, reps: 15 }] })
    ]
    const record = getExerciseRecord(getExercise('db-ohp'), sessions)
    expect(record.weight).toBe(5.5)
    expect(record.reps).toBe(9)
    expect(record.date).toBe(at(7).toISOString())
  })

  it('calcula récords de peso corporal por repeticiones', () => {
    const sessions = [
      session({ date: at(5), exerciseId: 'pushups', sets: [{ weight: 0, reps: 9 }, { weight: 0, reps: 10 }] }),
      session({ date: at(7), exerciseId: 'pushups', sets: [{ weight: 0, reps: 8 }] })
    ]
    const record = getExerciseRecord(getExercise('pushups'), sessions)
    expect(record.reps).toBe(10)
  })

  it('lista récords personales una sola vez por ejercicio', () => {
    const sessions = [
      session({ date: at(5), sets: [{ weight: 4, reps: 10 }] }),
      session({ date: at(7), sets: [{ weight: 5, reps: 8 }] })
    ]
    const records = getPersonalRecords(sessions)
    expect(records).toHaveLength(1)
    expect(records[0].exercise.id).toBe('db-ohp')
    expect(records[0].record.weight).toBe(5)
  })

  it('resume la evolución por ejercicio con la variación frente a la sesión anterior', () => {
    const sessions = [
      session({ date: at(5), sets: [{ weight: 4, reps: 10 }] }),
      session({ date: at(7), sets: [{ weight: 4, reps: 12 }] }),
      session({ date: at(9), sets: [{ weight: 5.5, reps: 8 }] }),
      session({ date: at(11), exerciseId: 'pushups', sets: [{ weight: 0, reps: 10 }] })
    ]
    const list = getExerciseProgressList(sessions)
    const press = list.find((item) => item.exercise.id === 'db-ohp')
    expect(press.sessionsCount).toBe(3)
    expect(press.deltaLabel).toBe('+1,5 kg')
    expect(press.direction).toBe('up')
    const pushups = list.find((item) => item.exercise.id === 'pushups')
    expect(pushups.deltaLabel).toBe('Primera vez')
  })
})
