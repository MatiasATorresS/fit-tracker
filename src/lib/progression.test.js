import { describe, expect, it } from 'vitest'
import { getExercise } from '../data/exercises.js'
import { ROUTINE_MAP } from '../data/routines.js'
import { DEFAULT_LIMITS } from './storage.js'
import {
  createActiveSession,
  getMaxWeight,
  getProgression,
  getStartingWeight,
  INCREASE_STEP
} from './progression.js'

let seq = 0
function session({ exerciseId = 'db-ohp', sets, date, routineId = 'A' }) {
  seq += 1
  const finished = new Date(date)
  const started = new Date(finished.getTime() - 45 * 60 * 1000)
  return {
    id: `s${seq}`,
    routineId,
    startedAt: started.toISOString(),
    finishedAt: finished.toISOString(),
    durationSec: 45 * 60,
    exercises: [
      {
        exerciseId,
        sets: sets.map((set) => ({ weight: set.weight, reps: set.reps, done: true }))
      }
    ]
  }
}

const at = (day, hour = 10) => new Date(2026, 0, day, hour, 0, 0)

describe('getMaxWeight y carga inicial', () => {
  it('usa el límite por mancuerna, barra, kettlebell y 0 para peso corporal', () => {
    expect(getMaxWeight(getExercise('db-ohp'), DEFAULT_LIMITS)).toBe(7.5)
    expect(getMaxWeight(getExercise('barbell-squat'), DEFAULT_LIMITS)).toBe(15)
    expect(getMaxWeight(getExercise('goblet-squat'), DEFAULT_LIMITS)).toBe(7.5)
    expect(getMaxWeight(getExercise('pushups'), DEFAULT_LIMITS)).toBe(0)
  })

  it('propone la carga inicial configurada o un 40 % del límite redondeado a 0,5 kg', () => {
    expect(getStartingWeight(getExercise('db-ohp'), DEFAULT_LIMITS)).toBe(0)
    expect(getStartingWeight(getExercise('db-floor-press'), DEFAULT_LIMITS)).toBe(3)
    expect(getStartingWeight(getExercise('barbell-squat'), DEFAULT_LIMITS)).toBe(6)
    expect(getStartingWeight(getExercise('pushups'), DEFAULT_LIMITS)).toBe(0)
    expect(getStartingWeight(getExercise('barbell-squat'), { dumbbell: 20, barbell: 40, kettlebell: 20 })).toBe(16)
  })
})

describe('progresión con cargas', () => {
  it('sin historial recomienda empezar suave con 1 serie', () => {
    const result = getProgression('db-ohp', [], DEFAULT_LIMITS)
    expect(result.status).toBe('start')
    expect(result.suggestedWeight).toBe(0)
    expect(result.suggestedSets).toBe(1)
  })

  it('mantiene el peso mientras no se llega al tope de repeticiones', () => {
    const sessions = [session({ sets: [{ weight: 4, reps: 12 }, { weight: 4, reps: 11 }, { weight: 4, reps: 10 }], date: at(5) })]
    const result = getProgression('db-ohp', sessions, DEFAULT_LIMITS)
    expect(result.status).toBe('maintain')
    expect(result.suggestedWeight).toBe(4)
    expect(result.suggestedSets).toBe(3)
    expect(result.detail).toContain('Mantén 4 kg')
  })

  it('exige completar todas las series objetivo antes de considerar éxito', () => {
    // El press de hombros con barra mantiene 3 series como objetivo de ejemplo.
    const sessions = [session({ exerciseId: 'barbell-ohp', sets: [{ weight: 4, reps: 12 }, { weight: 4, reps: 12 }], date: at(5) })]
    const result = getProgression('barbell-ohp', sessions, DEFAULT_LIMITS)
    expect(result.status).toBe('maintain')
    expect(result.headline).toContain('Completa todas las series')
    expect(result.detail).toContain('falta 1 serie')
  })

  it('calcula las repeticiones que faltan según la serie más baja, no la mejor', () => {
    const sessions = [session({ sets: [{ weight: 4, reps: 12 }, { weight: 4, reps: 11 }, { weight: 4, reps: 10 }], date: at(5) })]
    const result = getProgression('db-ohp', sessions, DEFAULT_LIMITS)
    expect(result.detail).toContain('faltan 2 repeticiones')
    expect(result.detail).not.toContain('faltan 0')
  })

  it('con una sola sesión perfecta pide consolidar, no sube todavía', () => {
    const sessions = [session({ sets: [{ weight: 4, reps: 12 }, { weight: 4, reps: 12 }, { weight: 4, reps: 13 }], date: at(5) })]
    const result = getProgression('db-ohp', sessions, DEFAULT_LIMITS)
    expect(result.status).toBe('almost')
    expect(result.suggestedWeight).toBe(4)
    expect(result.streak).toBe(1)
  })

  it('sube 1,5 kg tras dos sesiones seguidas en el tope con el mismo peso', () => {
    const sessions = [
      session({ sets: [{ weight: 4, reps: 12 }, { weight: 4, reps: 12 }, { weight: 4, reps: 12 }], date: at(5) }),
      session({ sets: [{ weight: 4, reps: 13 }, { weight: 4, reps: 12 }, { weight: 4, reps: 12 }], date: at(7) })
    ]
    const result = getProgression('db-ohp', sessions, DEFAULT_LIMITS)
    expect(result.status).toBe('increase')
    expect(result.suggestedWeight).toBe(4 + INCREASE_STEP)
    expect(result.suggestedSets).toBe(1)
    expect(result.streak).toBe(2)
  })

  it('no sube si entre las dos sesiones perfectas hubo una sesión normal', () => {
    const sessions = [
      session({ sets: [{ weight: 4, reps: 12 }, { weight: 4, reps: 12 }, { weight: 4, reps: 12 }], date: at(3) }),
      session({ sets: [{ weight: 4, reps: 10 }, { weight: 4, reps: 10 }, { weight: 4, reps: 9 }], date: at(5) }),
      session({ sets: [{ weight: 4, reps: 12 }, { weight: 4, reps: 12 }, { weight: 4, reps: 12 }], date: at(7) })
    ]
    expect(getProgression('db-ohp', sessions, DEFAULT_LIMITS).status).toBe('almost')
  })

  it('reinicia la racha si cambia el peso de trabajo', () => {
    const sessions = [
      session({ sets: [{ weight: 4, reps: 12 }, { weight: 4, reps: 12 }, { weight: 4, reps: 12 }], date: at(5) }),
      session({ sets: [{ weight: 5.5, reps: 12 }, { weight: 5.5, reps: 12 }, { weight: 5.5, reps: 12 }], date: at(7) })
    ]
    const result = getProgression('db-ohp', sessions, DEFAULT_LIMITS)
    expect(result.status).toBe('almost')
    expect(result.suggestedWeight).toBe(5.5)
  })

  it('si no se llega al mínimo en ninguna serie propone bajar un 10 %', () => {
    const sessions = [session({ sets: [{ weight: 7, reps: 6 }, { weight: 7, reps: 5 }, { weight: 7, reps: 5 }], date: at(5) })]
    const result = getProgression('db-ohp', sessions, DEFAULT_LIMITS)
    expect(result.status).toBe('deload')
    expect(result.suggestedWeight).toBe(6)
  })

  it('no supera el límite del equipo al subir', () => {
    const sessions = [
      session({ sets: [{ weight: 7, reps: 12 }, { weight: 7, reps: 12 }, { weight: 7, reps: 12 }], date: at(5) }),
      session({ sets: [{ weight: 7, reps: 12 }, { weight: 7, reps: 12 }, { weight: 7, reps: 12 }], date: at(7) })
    ]
    const result = getProgression('db-ohp', sessions, DEFAULT_LIMITS)
    expect(result.suggestedWeight).toBe(7.5)
    expect(result.suggestedSets).toBe(1)
    expect(result.streak).toBe(2)
  })

  it('en el techo de peso parte de las 2 series base hasta llegar a 4', () => {
    const base = [{ weight: 7.5, reps: 12 }, { weight: 7.5, reps: 12 }]
    const sessions = [session({ sets: base, date: at(5) }), session({ sets: base, date: at(7) })]
    const result = getProgression('db-ohp', sessions, DEFAULT_LIMITS)
    expect(result.status).toBe('increase')
    expect(result.action).toBe('+1 serie')
    expect(result.suggestedSets).toBe(3)
  })

  it('en el techo de peso con 3 series manda añadir una cuarta serie', () => {
    const sessions = [
      session({ sets: [{ weight: 7.5, reps: 12 }, { weight: 7.5, reps: 12 }, { weight: 7.5, reps: 12 }], date: at(5) }),
      session({ sets: [{ weight: 7.5, reps: 12 }, { weight: 7.5, reps: 12 }, { weight: 7.5, reps: 12 }], date: at(7) })
    ]
    const result = getProgression('db-ohp', sessions, DEFAULT_LIMITS)
    expect(result.status).toBe('increase')
    expect(result.action).toBe('+1 serie')
    expect(result.suggestedWeight).toBe(7.5)
    expect(result.suggestedSets).toBe(4)
  })

  it('en el techo de peso con 4 series dominadas recomienda intensificar sin subir más', () => {
    const four = [{ weight: 7.5, reps: 12 }, { weight: 7.5, reps: 12 }, { weight: 7.5, reps: 12 }, { weight: 7.5, reps: 12 }]
    const sessions = [session({ sets: four, date: at(5) }), session({ sets: four, date: at(7) })]
    const result = getProgression('db-ohp', sessions, DEFAULT_LIMITS)
    expect(result.status).toBe('cap')
    expect(result.suggestedWeight).toBe(7.5)
    expect(result.suggestedSets).toBe(4)
    expect(result.headline).toContain('7,5 kg')
  })

  it('respeta límites personalizados más altos', () => {
    const limits = { dumbbell: 15, barbell: 40, kettlebell: 24 }
    const sessions = [
      session({ sets: [{ weight: 13.5, reps: 12 }, { weight: 13.5, reps: 12 }, { weight: 13.5, reps: 12 }], date: at(5) }),
      session({ sets: [{ weight: 13.5, reps: 12 }, { weight: 13.5, reps: 12 }, { weight: 13.5, reps: 12 }], date: at(7) })
    ]
    const result = getProgression('db-ohp', sessions, limits)
    expect(result.status).toBe('increase')
    expect(result.suggestedWeight).toBe(15)
  })
})

describe('progresión a peso corporal', () => {
  const perfect = [{ weight: 0, reps: 12 }, { weight: 0, reps: 12 }, { weight: 0, reps: 12 }]

  it('empieza suave, consolida una vez y luego suma una serie', () => {
    expect(getProgression('pushups', [], DEFAULT_LIMITS).status).toBe('start')
    const one = [session({ exerciseId: 'pushups', sets: perfect, date: at(5) })]
    expect(getProgression('pushups', one, DEFAULT_LIMITS).status).toBe('almost')
    const two = [...one, session({ exerciseId: 'pushups', sets: perfect, date: at(7) })]
    const result = getProgression('pushups', two, DEFAULT_LIMITS)
    expect(result.status).toBe('increase')
    expect(result.action).toBe('+1 serie')
    expect(result.suggestedSets).toBe(4)
  })

  it('con 4 series dominadas recomienda subir la dificultad', () => {
    const four = [...perfect, { weight: 0, reps: 12 }]
    const sessions = [
      session({ exerciseId: 'pushups', sets: four, date: at(5) }),
      session({ exerciseId: 'pushups', sets: four, date: at(7) })
    ]
    const result = getProgression('pushups', sessions, DEFAULT_LIMITS)
    expect(result.status).toBe('cap')
    expect(result.suggestedSets).toBe(4)
  })

  it('si no llega al mínimo sugiere una regresión', () => {
    const sessions = [session({ exerciseId: 'pushups', sets: [{ weight: 0, reps: 3 }, { weight: 0, reps: 3 }, { weight: 0, reps: 2 }], date: at(5) })]
    const result = getProgression('pushups', sessions, DEFAULT_LIMITS)
    expect(result.status).toBe('regress')
  })

  it('funciona con isométricos medidos en segundos', () => {
    const sets = [{ weight: 0, reps: 45 }, { weight: 0, reps: 45 }, { weight: 0, reps: 45 }]
    const sessions = [
      session({ exerciseId: 'plank', sets, date: at(5) }),
      session({ exerciseId: 'plank', sets, date: at(7) })
    ]
    const result = getProgression('plank', sessions, DEFAULT_LIMITS)
    expect(result.status).toBe('increase')
    expect(result.suggestedSets).toBe(4)
  })
})

describe('createActiveSession', () => {
  const routine = ROUTINE_MAP.A

  it('precarga la primera sesión con la carga inicial y el mínimo de repeticiones', () => {
    const active = createActiveSession(routine, [], DEFAULT_LIMITS, at(5, 18))
    expect(active.routineId).toBe('A')
    expect(active.exercises).toHaveLength(routine.exerciseIds.length)
    const press = active.exercises.find((entry) => entry.exerciseId === 'db-ohp')
    expect(press.sets).toEqual([{ weight: 0, reps: 8, done: false }])
    const plank = active.exercises.find((entry) => entry.exerciseId === 'plank')
    expect(plank.sets[0]).toEqual({ weight: 0, reps: 20, done: false })
    expect(active.rest).toBeNull()
    expect(active.pausedAt).toBeNull()
  })

  it('tras una sesión perfecta mantiene el peso y precarga las repeticiones logradas', () => {
    const sessions = [session({ sets: [{ weight: 4, reps: 12 }, { weight: 4, reps: 11 }, { weight: 4, reps: 10 }], date: at(5) })]
    const active = createActiveSession(ROUTINE_MAP.A, sessions, DEFAULT_LIMITS, at(7, 18))
    const press = active.exercises.find((entry) => entry.exerciseId === 'db-ohp')
    expect(press.sets.map((set) => set.weight)).toEqual([4, 4, 4])
    expect(press.sets.map((set) => set.reps)).toEqual([12, 11, 10])
  })

  it('tras dos sesiones perfectas sube el peso y reinicia las repeticiones al mínimo', () => {
    const perfect = [{ weight: 4, reps: 12 }, { weight: 4, reps: 12 }, { weight: 4, reps: 12 }]
    const sessions = [session({ sets: perfect, date: at(5) }), session({ sets: perfect, date: at(7) })]
    const active = createActiveSession(ROUTINE_MAP.A, sessions, DEFAULT_LIMITS, at(9, 18))
    const press = active.exercises.find((entry) => entry.exerciseId === 'db-ohp')
    expect(press.sets.map((set) => set.weight)).toEqual([5.5])
    expect(press.sets.map((set) => set.reps)).toEqual([8])
  })

  it('en el techo de peso añade la serie extra con el mínimo de repeticiones', () => {
    const perfect = [{ weight: 7.5, reps: 12 }, { weight: 7.5, reps: 12 }, { weight: 7.5, reps: 12 }]
    const sessions = [session({ sets: perfect, date: at(5) }), session({ sets: perfect, date: at(7) })]
    const active = createActiveSession(ROUTINE_MAP.A, sessions, DEFAULT_LIMITS, at(9, 18))
    const press = active.exercises.find((entry) => entry.exerciseId === 'db-ohp')
    expect(press.sets).toHaveLength(4)
    expect(press.sets[3]).toEqual({ weight: 7.5, reps: 8, done: false })
  })

  it('la rutina Full Body arranca con 9 ejercicios y las series objetivo (1 en zancadas, press de hombros y curl)', () => {
    const active = createActiveSession(ROUTINE_MAP.FB, [], DEFAULT_LIMITS, at(5, 18))
    expect(active.routineId).toBe('FB')
    expect(active.exercises).toHaveLength(9)
    const oneSetIds = new Set(['reverse-lunge', 'db-ohp', 'db-alt-curl'])
    for (const entry of active.exercises) {
      expect(entry.sets).toHaveLength(oneSetIds.has(entry.exerciseId) ? 1 : 2)
      expect(entry.sets.every((set) => set.done === false)).toBe(true)
    }
  })
})
