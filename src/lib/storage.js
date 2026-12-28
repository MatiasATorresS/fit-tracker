import { EXERCISE_MAP } from '../data/exercises.js'
import { ROUTINE_MAP } from '../data/routines.js'

export const STORAGE_KEY = 'fit-tracker:data:v1'
export const APP_ID = 'fit-tracker'
export const SCHEMA_VERSION = 1

export const DEFAULT_LIMITS = Object.freeze({
  dumbbell: 7.5,
  barbell: 15,
  kettlebell: 15
})

export const DEFAULT_PREFERENCES = Object.freeze({
  sound: true,
  vibration: true
})

export const LIMIT_FIELDS = [
  { key: 'dumbbell', label: 'Máximo por mancuerna', hint: 'Cada mancuerna. El total del set son 2 × este valor.' },
  { key: 'barbell', label: 'Máximo en barra', hint: 'Peso total montado en la barra larga.' },
  { key: 'kettlebell', label: 'Máximo en kettlebell', hint: 'Peso total del accesorio kettlebell.' }
]

/** Perfil inicial orientativo; todos los campos se pueden editar en la pantalla de perfil. */
export const DEFAULT_PROFILE = Object.freeze({
  age: 24,
  sex: 'male',
  heightCm: 165,
  goal: 'muscle',
  frequency: 3,
  level: 'beginner',
  place: 'home',
  initialWeightKg: 50,
  weightKg: 50,
  weightUpdatedAt: null
})

const SEX_VALUES = ['male', 'female', 'other']
const GOAL_VALUES = ['muscle', 'strength', 'conditioning', 'maintain']
const LEVEL_VALUES = ['beginner', 'intermediate', 'advanced']
const PLACE_VALUES = ['home', 'gym']

export function createDefaultData() {
  return {
    version: SCHEMA_VERSION,
    sessions: [],
    activeSession: null,
    limits: { ...DEFAULT_LIMITS },
    preferences: { ...DEFAULT_PREFERENCES },
    profile: { ...DEFAULT_PROFILE },
    weightLog: []
  }
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isIsoDate(value) {
  if (typeof value !== 'string') return false
  const date = new Date(value)
  return !Number.isNaN(date.getTime())
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value)
}

function validateSet(raw) {
  if (!isObject(raw)) return null
  const weight = Number(raw.weight)
  const reps = Number(raw.reps)
  if (!Number.isFinite(weight) || weight < 0 || weight > 1000) return null
  if (!Number.isFinite(reps) || reps <= 0 || reps > 10000) return null
  return { weight: Math.round(weight * 100) / 100, reps: Math.round(reps), done: true }
}

function validateExerciseEntry(raw, { allowEmpty = false } = {}) {
  if (!isObject(raw) || typeof raw.exerciseId !== 'string' || !EXERCISE_MAP[raw.exerciseId]) return null
  if (!Array.isArray(raw.sets) || raw.sets.length > 20) return null
  const sets = raw.sets.map(validateSet)
  if (sets.some((set) => !set)) return null
  if (!allowEmpty && sets.length === 0) return null
  return { exerciseId: raw.exerciseId, sets }
}

export function validateCompletedSession(raw) {
  if (!isObject(raw)) return null
  if (typeof raw.id !== 'string' || !raw.id) return null
  if (typeof raw.routineId !== 'string' || !ROUTINE_MAP[raw.routineId]) return null
  if (!isIsoDate(raw.startedAt) || !isIsoDate(raw.finishedAt)) return null
  const started = new Date(raw.startedAt)
  const finished = new Date(raw.finishedAt)
  if (finished < started) return null
  if (!Array.isArray(raw.exercises) || raw.exercises.length === 0 || raw.exercises.length > 30) return null
  const exercises = raw.exercises.map((entry) => validateExerciseEntry(entry, { allowEmpty: true }))
  if (exercises.some((entry) => !entry)) return null
  const totalSets = exercises.reduce((total, entry) => total + entry.sets.length, 0)
  if (totalSets === 0) return null
  const durationSec = isFiniteNumber(raw.durationSec) && raw.durationSec >= 0 ? Math.round(raw.durationSec) : undefined
  return {
    id: raw.id,
    routineId: raw.routineId,
    startedAt: new Date(raw.startedAt).toISOString(),
    finishedAt: new Date(raw.finishedAt).toISOString(),
    ...(durationSec !== undefined ? { durationSec } : {}),
    exercises
  }
}

function validateLimits(raw) {
  if (!isObject(raw)) return null
  const limits = {}
  for (const key of Object.keys(DEFAULT_LIMITS)) {
    const value = Number(raw[key])
    if (!Number.isFinite(value) || value < 0.5 || value > 500) return null
    limits[key] = Math.round(value * 100) / 100
  }
  return limits
}

function validatePreferences(raw) {
  if (!isObject(raw)) return null
  return {
    sound: raw.sound !== false,
    vibration: raw.vibration !== false
  }
}

function isValidWeight(value) {
  return isFiniteNumber(value) && value >= 25 && value <= 300
}

/** Normaliza un perfil: cada campo inválido cae al valor por defecto. */
export function validateProfile(raw) {
  const defaults = { ...DEFAULT_PROFILE }
  if (!isObject(raw)) return defaults
  const initialWeightKg = isValidWeight(raw.initialWeightKg) ? Math.round(raw.initialWeightKg * 10) / 10 : defaults.initialWeightKg
  return {
    age: Number.isInteger(raw.age) && raw.age >= 10 && raw.age <= 100 ? raw.age : defaults.age,
    sex: SEX_VALUES.includes(raw.sex) ? raw.sex : defaults.sex,
    heightCm: isFiniteNumber(raw.heightCm) && raw.heightCm >= 100 && raw.heightCm <= 250 ? Math.round(raw.heightCm) : defaults.heightCm,
    goal: GOAL_VALUES.includes(raw.goal) ? raw.goal : defaults.goal,
    frequency: raw.frequency === 4 ? 4 : defaults.frequency,
    level: LEVEL_VALUES.includes(raw.level) ? raw.level : defaults.level,
    place: PLACE_VALUES.includes(raw.place) ? raw.place : defaults.place,
    initialWeightKg,
    weightKg: isValidWeight(raw.weightKg) ? Math.round(raw.weightKg * 10) / 10 : initialWeightKg,
    weightUpdatedAt: isIsoDate(raw.weightUpdatedAt) ? new Date(raw.weightUpdatedAt).toISOString() : null
  }
}

function validateWeightLog(raw) {
  if (!Array.isArray(raw)) return []
  const entries = []
  const ids = new Set()
  for (const item of raw) {
    if (!isObject(item) || typeof item.id !== 'string' || !item.id || ids.has(item.id)) continue
    if (!isIsoDate(item.date) || !isValidWeight(item.kg)) continue
    ids.add(item.id)
    entries.push({ id: item.id, date: new Date(item.date).toISOString(), kg: Math.round(item.kg * 10) / 10 })
  }
  return entries.sort((a, b) => new Date(a.date) - new Date(b.date)).slice(-1000)
}

export function validateActiveSession(raw) {
  if (!isObject(raw)) return null
  if (typeof raw.id !== 'string' || !raw.id) return null
  if (typeof raw.routineId !== 'string' || !ROUTINE_MAP[raw.routineId]) return null
  if (!isIsoDate(raw.startedAt)) return null
  if (!Array.isArray(raw.exercises) || raw.exercises.length === 0 || raw.exercises.length > 30) return null
  const exercises = raw.exercises.map((entry) => validateExerciseEntry(entry, { allowEmpty: true }))
  if (exercises.some((entry) => !entry)) return null
  const currentIndex = Number.isInteger(raw.currentIndex) && raw.currentIndex >= 0 && raw.currentIndex < exercises.length ? raw.currentIndex : 0
  const pausedMs = isFiniteNumber(raw.pausedMs) && raw.pausedMs >= 0 ? Math.round(raw.pausedMs) : 0
  const pausedAt = isIsoDate(raw.pausedAt) ? new Date(raw.pausedAt).toISOString() : null
  let rest = null
  if (isObject(raw.rest)) {
    const durationSec = Number(raw.rest.durationSec)
    if (!Number.isFinite(durationSec) || durationSec <= 0 || durationSec > 3600) return null
    const endsAt = isFiniteNumber(raw.rest.endsAt) ? raw.rest.endsAt : null
    const remainingMs = isFiniteNumber(raw.rest.remainingMs) && raw.rest.remainingMs >= 0 ? raw.rest.remainingMs : null
    if (endsAt === null && remainingMs === null) return null
    rest = { durationSec, endsAt, remainingMs }
  }
  return {
    id: raw.id,
    routineId: raw.routineId,
    startedAt: new Date(raw.startedAt).toISOString(),
    exercises,
    currentIndex,
    rest,
    pausedAt,
    pausedMs
  }
}

export function loadData(storage) {
  try {
    const raw = storage?.getItem(STORAGE_KEY)
    if (!raw) return createDefaultData()
    const parsed = JSON.parse(raw)
    if (!isObject(parsed)) return createDefaultData()
    const defaults = createDefaultData()
    const sessions = Array.isArray(parsed.sessions)
      ? parsed.sessions
          .map(validateCompletedSession)
          .filter(Boolean)
          .filter((session, index, list) => list.findIndex((other) => other.id === session.id) === index)
      : []
    const weightLog = validateWeightLog(parsed.weightLog)
    const profile = validateProfile(parsed.profile)
    const lastWeight = weightLog[weightLog.length - 1]
    if (lastWeight) {
      profile.weightKg = lastWeight.kg
      profile.weightUpdatedAt = lastWeight.date
    }
    return {
      version: SCHEMA_VERSION,
      sessions,
      activeSession: validateActiveSession(parsed.activeSession),
      limits: validateLimits(parsed.limits) || { ...defaults.limits },
      preferences: validatePreferences(parsed.preferences) || { ...defaults.preferences },
      profile,
      weightLog
    }
  } catch {
    return createDefaultData()
  }
}

export function saveData(data, storage) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

export function buildBackup(data, now = new Date()) {
  return {
    app: APP_ID,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    data: {
      sessions: data.sessions,
      limits: data.limits,
      preferences: data.preferences,
      profile: data.profile,
      weightLog: data.weightLog
    }
  }
}

export function exportBackup(data, now = new Date()) {
  return JSON.stringify(buildBackup(data, now), null, 2)
}

/**
 * Valida un respaldo exportado por Fit Tracker.
 * Devuelve { ok: true, data } listo para reemplazar los datos locales,
 * o { ok: false, error } con un mensaje comprensible.
 */
export function parseBackup(text) {
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    return { ok: false, error: 'El archivo no es un JSON válido.' }
  }
  if (!isObject(parsed) || parsed.app !== APP_ID) {
    return { ok: false, error: 'El archivo no parece un respaldo de Fit Tracker.' }
  }
  if (!Number.isInteger(parsed.schemaVersion) || parsed.schemaVersion < 1) {
    return { ok: false, error: 'El respaldo no indica una versión de formato válida.' }
  }
  if (parsed.schemaVersion > SCHEMA_VERSION) {
    return { ok: false, error: 'El respaldo fue creado con una versión más nueva de la app. Actualiza Fit Tracker antes de importarlo.' }
  }
  if (!isObject(parsed.data)) {
    return { ok: false, error: 'Al respaldo le faltan los datos.' }
  }
  if (!Array.isArray(parsed.data.sessions)) {
    return { ok: false, error: 'El respaldo no contiene una lista de entrenamientos válida.' }
  }
  const sessions = []
  const ids = new Set()
  for (const rawSession of parsed.data.sessions) {
    const session = validateCompletedSession(rawSession)
    if (!session) return { ok: false, error: 'El respaldo contiene un entrenamiento con datos dañados o incompatibles.' }
    if (ids.has(session.id)) return { ok: false, error: 'El respaldo contiene entrenamientos duplicados.' }
    ids.add(session.id)
    sessions.push(session)
  }
  const limits = validateLimits(parsed.data.limits)
  if (!limits) return { ok: false, error: 'Los límites de peso del respaldo no son válidos.' }
  const preferences = validatePreferences(parsed.data.preferences)
  if (!preferences) return { ok: false, error: 'Las preferencias del respaldo no son válidas.' }
  // Los respaldos del plan anterior no traen perfil ni peso: se completan con los valores por defecto.
  const weightLog = validateWeightLog(parsed.data.weightLog)
  const profile = validateProfile(parsed.data.profile)
  const lastWeight = weightLog[weightLog.length - 1]
  if (lastWeight) {
    profile.weightKg = lastWeight.kg
    profile.weightUpdatedAt = lastWeight.date
  }
  return {
    ok: true,
    data: {
      version: SCHEMA_VERSION,
      sessions,
      activeSession: null,
      limits,
      preferences,
      profile,
      weightLog
    }
  }
}
