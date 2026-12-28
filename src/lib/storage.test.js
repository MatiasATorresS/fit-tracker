import { describe, expect, it } from 'vitest'
import {
  APP_ID,
  buildBackup,
  createDefaultData,
  DEFAULT_LIMITS,
  exportBackup,
  loadData,
  parseBackup,
  saveData,
  STORAGE_KEY
} from './storage.js'

function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial))
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, value),
    removeItem: (key) => map.delete(key)
  }
}

const validSession = {
  id: 'session_1',
  routineId: 'A',
  startedAt: '2026-01-05T18:00:00.000Z',
  finishedAt: '2026-01-05T18:45:00.000Z',
  durationSec: 2700,
  exercises: [
    {
      exerciseId: 'db-ohp',
      sets: [
        { weight: 4, reps: 12, done: true },
        { weight: 4, reps: 12, done: true },
        { weight: 4, reps: 11, done: true }
      ]
    }
  ]
}

describe('persistencia local', () => {
  it('devuelve datos por defecto si no hay nada guardado', () => {
    const data = loadData(memoryStorage())
    expect(data.sessions).toEqual([])
    expect(data.activeSession).toBeNull()
    expect(data.limits).toEqual(DEFAULT_LIMITS)
  })

  it('guarda y recupera los datos', () => {
    const storage = memoryStorage()
    const data = createDefaultData()
    data.sessions.push(validSession)
    expect(saveData(data, storage)).toBe(true)
    const loaded = loadData(storage)
    expect(loaded.sessions).toHaveLength(1)
    expect(loaded.sessions[0].id).toBe('session_1')
  })

  it('tolera JSON corrupto sin romper la app', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: '{esto no es json' })
    expect(loadData(storage).sessions).toEqual([])
  })

  it('descarta sesiones inválidas pero conserva las válidas', () => {
    const raw = JSON.stringify({
      sessions: [validSession, { ...validSession, id: 'bad', exercises: [{ exerciseId: 'inventado', sets: [{ weight: 1, reps: 1 }] }] }],
      limits: { dumbbell: 7.5, barbell: 15, kettlebell: 15 }
    })
    const loaded = loadData(memoryStorage({ [STORAGE_KEY]: raw }))
    expect(loaded.sessions.map((session) => session.id)).toEqual(['session_1'])
  })

  it('sanea una sesión activa dañada sin perder el historial', () => {
    const raw = JSON.stringify({ sessions: [validSession], activeSession: { id: 'x', routineId: 'Z' } })
    const loaded = loadData(memoryStorage({ [STORAGE_KEY]: raw }))
    expect(loaded.sessions).toHaveLength(1)
    expect(loaded.activeSession).toBeNull()
  })
})

describe('exportar e importar respaldos', () => {
  it('genera un respaldo con metadatos y sin la sesión activa', () => {
    const data = createDefaultData()
    data.sessions.push(validSession)
    data.activeSession = { id: 'activa' }
    const backup = buildBackup(data, new Date('2026-02-01T12:00:00.000Z'))
    expect(backup.app).toBe(APP_ID)
    expect(backup.schemaVersion).toBe(1)
    expect(backup.exportedAt).toBe('2026-02-01T12:00:00.000Z')
    expect(backup.data.sessions).toHaveLength(1)
    expect(backup.data.activeSession).toBeUndefined()
  })

  it('importa un respaldo propio y limpia la sesión activa', () => {
    const data = createDefaultData()
    data.sessions.push(validSession)
    data.limits = { dumbbell: 10, barbell: 20, kettlebell: 16 }
    data.preferences.sound = false
    const text = exportBackup(data)
    const result = parseBackup(text)
    expect(result.ok).toBe(true)
    expect(result.data.sessions).toHaveLength(1)
    expect(result.data.limits).toEqual({ dumbbell: 10, barbell: 20, kettlebell: 16 })
    expect(result.data.preferences.sound).toBe(false)
    expect(result.data.activeSession).toBeNull()
  })

  it('rechaza archivos que no son JSON o no son de Fit Tracker', () => {
    expect(parseBackup('no es json').ok).toBe(false)
    expect(parseBackup(JSON.stringify({ app: 'otra-app', schemaVersion: 1, data: { sessions: [] } })).ok).toBe(false)
  })

  it('rechaza versiones futuras del formato', () => {
    const result = parseBackup(JSON.stringify({ ...buildBackup(createDefaultData()), schemaVersion: 99 }))
    expect(result.ok).toBe(false)
    expect(result.error).toContain('versión más nueva')
  })

  it('rechaza sesiones duplicadas o con datos imposibles', () => {
    const duplicated = buildBackup(createDefaultData())
    duplicated.data.sessions = [validSession, { ...validSession }]
    expect(parseBackup(JSON.stringify(duplicated)).ok).toBe(false)

    const impossible = buildBackup(createDefaultData())
    impossible.data.sessions = [
      { ...validSession, exercises: [{ exerciseId: 'db-ohp', sets: [{ weight: 4, reps: -3 }] }] }
    ]
    expect(parseBackup(JSON.stringify(impossible)).ok).toBe(false)
  })

  it('rechaza límites inválidos', () => {
    const backup = buildBackup(createDefaultData())
    backup.data.limits = { dumbbell: 0, barbell: 15, kettlebell: 15 }
    expect(parseBackup(JSON.stringify(backup)).ok).toBe(false)
  })

  it('acepta un respaldo sin sesiones', () => {
    const result = parseBackup(exportBackup(createDefaultData()))
    expect(result.ok).toBe(true)
    expect(result.data.sessions).toEqual([])
  })

  it('incluye perfil y registro de peso, y los restaura', () => {
    const data = createDefaultData()
    data.profile = { ...data.profile, goal: 'strength', initialWeightKg: 50, weightKg: 51.2, weightUpdatedAt: '2026-02-01T08:00:00.000Z' }
    data.weightLog = [{ id: 'w1', date: '2026-02-01T08:00:00.000Z', kg: 51.2 }]
    const result = parseBackup(exportBackup(data))
    expect(result.ok).toBe(true)
    expect(result.data.profile.goal).toBe('strength')
    expect(result.data.profile.weightKg).toBe(51.2)
    expect(result.data.weightLog).toEqual(data.weightLog)
  })

  it('completa perfil y peso con valores por defecto si el respaldo es del plan anterior', () => {
    const backup = buildBackup(createDefaultData())
    delete backup.data.profile
    delete backup.data.weightLog
    const result = parseBackup(JSON.stringify(backup))
    expect(result.ok).toBe(true)
    expect(result.data.profile.initialWeightKg).toBe(50)
    expect(result.data.profile.frequency).toBe(3)
    expect(result.data.weightLog).toEqual([])
  })

  it('ignora mediciones de peso inválidas y toma la última como peso actual', () => {
    const raw = JSON.stringify({
      sessions: [],
      profile: { weightKg: 999, heightCm: 'alta', frequency: 9 },
      weightLog: [
        { id: 'w1', date: '2026-02-01T08:00:00.000Z', kg: 50.5 },
        { id: 'w2', date: '2026-02-08T08:00:00.000Z', kg: 51 },
        { id: 'w3', date: '2026-02-09T08:00:00.000Z', kg: 900 }
      ]
    })
    const loaded = loadData(memoryStorage({ [STORAGE_KEY]: raw }))
    expect(loaded.weightLog.map((entry) => entry.id)).toEqual(['w1', 'w2'])
    expect(loaded.profile.weightKg).toBe(51)
    expect(loaded.profile.weightUpdatedAt).toBe('2026-02-08T08:00:00.000Z')
    expect(loaded.profile.heightCm).toBe(165)
    expect(loaded.profile.frequency).toBe(3)
  })
})
