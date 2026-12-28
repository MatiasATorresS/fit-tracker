import { getExercise, LOAD_TYPES } from '../data/exercises.js'
import { getExerciseHistory, getWorkingWeight } from './stats.js'

export const MAX_SETS = 4
export const INCREASE_STEP = 1.5
export const MIN_WEIGHT = 1.5

const EQUIPMENT_LIMIT_KEY = {
  dumbbells: 'dumbbell',
  barbell: 'barbell',
  kettlebell: 'kettlebell'
}

export function roundToHalf(value) {
  return Math.round((Number(value) || 0) * 2) / 2
}

export function getMaxWeight(exercise, limits) {
  if (!exercise || exercise.loadType === 'bodyweight') return 0
  const key = EQUIPMENT_LIMIT_KEY[exercise.equipment]
  return Number(limits?.[key]) || 0
}

/** Carga inicial: si el ejercicio define initialWeight, se usa ese valor; si no, 40 % del límite del equipo. */
export function getStartingWeight(exercise, limits) {
  const max = getMaxWeight(exercise, limits)
  if (!max) return 0
  if (typeof exercise?.initialWeight === 'number') {
    return Math.min(max, Math.max(0, roundToHalf(exercise.initialWeight)))
  }
  return Math.min(max, Math.max(MIN_WEIGHT, roundToHalf(max * 0.4)))
}

export function loadUnitLabel(exercise) {
  if (exercise.loadType === 'per_hand') return 'por mancuerna'
  if (exercise.loadType === 'single') return 'por mancuerna'
  return LOAD_TYPES[exercise.loadType]?.toLowerCase() || ''
}

function formatKg(value) {
  const n = Number(value) || 0
  return `${Number.isInteger(n) ? n : n.toFixed(1).replace('.', ',')} kg`
}

function evaluate(entry, target) {
  const sets = entry.sets
  const targetSets = target.sets
  const reps = sets.map((set) => Number(set.reps) || 0)
  return {
    sets,
    count: sets.length,
    enoughSets: sets.length >= targetSets,
    allAtMax: sets.length >= targetSets && reps.every((value) => value >= target.repsMax),
    maxReps: Math.max(...reps),
    minReps: Math.min(...reps),
    belowMin: Math.max(...reps) < target.repsMin
  }
}

function unitWord(target) {
  return target.unit === 'seg' ? 'segundos' : 'repeticiones'
}

function baseResult(overrides) {
  return {
    status: 'start',
    action: 'Empieza suave',
    headline: '',
    detail: '',
    suggestedWeight: 0,
    suggestedSets: 1,
    previousWeight: null,
    previousSets: null,
    streak: 0,
    historyCount: 0,
    ...overrides
  }
}

/**
 * Motor de sobrecarga progresiva conservador.
 *
 * Reglas principales:
 *  - Sin historial: carga orientativa baja (40 % del máximo) y foco en técnica.
 *  - Con historial: mantener peso hasta completar TODAS las series en el tope del rango.
 *  - Hacerlo dos sesiones seguidas con el mismo peso antes de subir (doble progresión).
 *  - Nunca superar el límite configurado del equipo; al llegar al tope se progresa
 *    añadiendo una serie (hasta 4) o intensificando la técnica.
 *  - En ejercicios a peso corporal se progresa en repeticiones/tiempo, luego series
 *    y finalmente variante más difícil.
 */
export function getProgression(exerciseOrId, sessions, limits) {
  const exercise = typeof exerciseOrId === 'string' ? getExercise(exerciseOrId) : exerciseOrId
  if (!exercise) throw new Error('Ejercicio desconocido')
  const yet = getProgressionStart(exercise, limits)
  const history = getExerciseHistory(sessions, exercise.id)
  if (!history.length) return yet

  const target = exercise.target
  const unit = unitWord(target)
  const last = history[history.length - 1]
  const lastEval = evaluate(last, target)
  const isBodyweight = exercise.loadType === 'bodyweight'
  const maxWeight = getMaxWeight(exercise, limits)
  const lastWeight = isBodyweight ? 0 : Number(last.workingWeight) || 0
  const base = {
    historyCount: history.length,
    previousWeight: lastWeight,
    previousSets: lastEval.count,
    suggestedWeight: lastWeight,
    suggestedSets: Math.max(target.sets, lastEval.count)
  }

  let streak = 0
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const entry = history[i]
    const evaluation = evaluate(entry, target)
    const sameWeight = isBodyweight || Math.abs((Number(entry.workingWeight) || 0) - lastWeight) < 0.01
    if (evaluation.allAtMax && sameWeight) streak += 1
    else break
  }

  const weightWord = isBodyweight ? 'tu peso corporal' : `${formatKg(lastWeight)} ${loadUnitLabel(exercise)}`

  // 1. No se alcanza el mínimo del rango.
  if (lastEval.belowMin) {
    if (isBodyweight) {
      return baseResult({
        ...base,
        status: 'regress',
        action: 'Usa una regresión',
        headline: 'Hazlo un poco más fácil',
        detail: `Aún no llegas a ${target.repsMin} ${unit} con buena técnica. Usa una variante más sencilla (por ejemplo, apoya las rodillas o eleva las manos) y vuelve a intentarlo cuando domines el rango.`,
        streak: 0
      })
    }
    const reduced = Math.max(MIN_WEIGHT, Math.floor(lastWeight * 0.9 * 2) / 2)
    return baseResult({
      ...base,
      status: 'deload',
      action: 'Baja un poco el peso',
      headline: 'Ajusta la carga para volver al rango',
      detail: `Con ${formatKg(lastWeight)} no llegaste a ${target.repsMin} ${unit} en ninguna serie. Prueba con aprox. ${formatKg(reduced)} (o mantén el peso si fue un mal día) y prioriza completar todas las series con técnica limpia.`,
      suggestedWeight: reduced,
      suggestedSets: target.sets,
      streak: 0
    })
  }

  // 2. Hay margen de repeticiones o faltan series: mantener carga y sumar reps.
  if (!lastEval.allAtMax) {
    const missingSets = Math.max(0, target.sets - lastEval.count)
    const missingReps = Math.max(0, target.repsMax - lastEval.minReps)
    const missingNote =
      missingSets > 0
        ? `Te ${missingSets === 1 ? 'falta 1 serie' : `faltan ${missingSets} series`} para completar las ${target.sets} del objetivo.`
        : `Te ${
            missingReps === 1
              ? `falta 1 ${target.unit === 'seg' ? 'segundo' : 'repetición'}`
              : `faltan ${missingReps} ${target.unit === 'seg' ? 'segundos' : 'repeticiones'}`
          } para llegar a ${target.repsMax} en todas las series (tu serie más baja está en ${lastEval.minReps}).`
    return baseResult({
      ...base,
      status: 'maintain',
      action: 'Suma repeticiones',
      headline: lastEval.enoughSets ? 'Mantén el peso y suma repeticiones' : 'Completa todas las series',
      detail: isBodyweight
        ? `Objetivo: ${target.sets} series de ${target.repsMin}–${target.repsMax} ${unit}. ${missingNote} Repite el ejercicio y suma una repetición o un segundo más.`
        : `Mantén ${weightWord} y busca sumar repeticiones en todas las series. ${missingNote} Cuando lo logres, consolídalo una sesión más antes de subir.`,
      streak: 0
    })
  }

  // 3. Sesión perfecta, pero solo una: consolidar antes de aumentar.
  if (streak < 2) {
    return baseResult({
      ...base,
      status: 'almost',
      action: 'Consolida',
      headline: 'Vas muy bien: consolida antes de subir',
      detail: isBodyweight
        ? `Completaste ${target.sets}×${target.repsMax} ${unit}. Repite la sesión con la misma técnica; si lo logras de nuevo, te propondremos añadir una serie o dificultad.`
        : `Completaste ${target.sets} series de ${target.repsMax} ${unit} con ${weightWord}. Repite esta sesión con el mismo peso y buena técnica; si lo logras de nuevo, te sugeriremos aumentar la carga.`,
      streak
    })
  }

  // 4. Dos sesiones seguidas en el tope: progresar.
  const currentSets = Math.max(target.sets, lastEval.count)

  if (isBodyweight) {
    if (currentSets < MAX_SETS) {
      return baseResult({
        ...base,
        status: 'increase',
        action: '+1 serie',
        headline: 'Suma una serie',
        detail: `Llevas dos sesiones completando ${target.sets}×${target.repsMax} ${unit}. Añade una serie (${currentSets + 1} en total) manteniendo la misma técnica. Cuando domines ${MAX_SETS} series, te propondremos una variante más difícil.`,
        suggestedSets: currentSets + 1,
        streak
      })
    }
    return baseResult({
      ...base,
      status: 'cap',
      action: 'Sube la dificultad',
      headline: 'Domina el ejercicio y sube la dificultad',
      detail: `Ya completas ${MAX_SETS} series de ${target.repsMax} ${unit}. Progresa sin peso extra: baja más lento, añade una pausa de 2 segundos o pasa a una variante más difícil (por ejemplo, más inclinación de manos o menos apoyo).`,
      suggestedSets: MAX_SETS,
      streak
    })
  }

  if (lastWeight < maxWeight - 0.01) {
    const nextWeight = Math.min(maxWeight, Math.max(roundToHalf(lastWeight + INCREASE_STEP), roundToHalf(lastWeight + 0.5)))
    return baseResult({
      ...base,
      status: 'increase',
      action: `Sube a ${formatKg(nextWeight)}`,
      headline: 'Sube el peso (con cabeza)',
      detail: `Llevas dos sesiones completando ${target.sets} series de ${target.repsMax} ${unit} con ${weightWord}. Prueba ${formatKg(nextWeight)} ${loadUnitLabel(exercise)} y vuelve al rango de ${target.repsMin}–${target.repsMax} ${unit}. Si la técnica se resiente, repite el peso anterior una sesión más.`,
      suggestedWeight: nextWeight,
      suggestedSets: target.sets,
      streak
    })
  }

  if (currentSets < MAX_SETS) {
    return baseResult({
      ...base,
      status: 'increase',
      action: '+1 serie',
      headline: 'Techo de peso: suma una serie',
      detail: `Ya usas el máximo de tu equipo (${formatKg(maxWeight)}) y dominas ${target.repsMax} ${unit}. Añade una serie (${currentSets + 1} en total) con el mismo peso. Cuando domines ${MAX_SETS} series, te propondremos intensificar la técnica.`,
      suggestedWeight: lastWeight,
      suggestedSets: currentSets + 1,
      streak
    })
  }

  return baseResult({
    ...base,
    status: 'cap',
    action: 'Intensifica la técnica',
    headline: `Estás en el techo de tu equipo (${formatKg(maxWeight)})`,
    detail: `Mantén el peso y aumenta la dificultad: pausa de 2 segundos en el punto de máximo estiramiento, bajada de 3 segundos o 1–2 repeticiones extra en la última serie cerca del fallo técnico. Con más discos o en el gimnasio podrás seguir subiendo.`,
    suggestedWeight: lastWeight,
    suggestedSets: MAX_SETS,
    streak
  })
}

function getProgressionStart(exercise, limits) {
  const isBodyweight = exercise.loadType === 'bodyweight'
  const target = exercise.target
  const unit = unitWord(target)
  if (isBodyweight) {
    return baseResult({
      status: 'start',
      action: 'Empieza suave',
      headline: 'Empieza con una técnica limpia',
      detail: `Sin prisa: haz ${target.sets} series de ${target.repsMin}–${target.repsMax} ${unit} con buen control. Si no llegas al rango, usa una variante más sencilla. Cuando completes el tope en todas las series, consolida una sesión y después te propondremos sumar una serie.`,
      suggestedWeight: 0,
      suggestedSets: target.sets
    })
  }
  const start = getStartingWeight(exercise, limits)
  const note = exercise.weightNote
    ? `Peso inicial indicado: ${exercise.weightNote}.`
    : `Prueba con aprox. ${formatKg(start)} ${loadUnitLabel(exercise)} (40 % del límite de tu equipo).`
  return baseResult({
    status: 'start',
    action: 'Empieza suave',
    headline: 'Empieza con una carga manejable',
    detail: `${note} Deja unas 3 repeticiones posibles al terminar cada serie. Objetivo: ${target.sets} series de ${target.repsMin}–${target.repsMax} ${unit}. Si llegas al tope con facilidad, sube solo un poco; si no, mantén o baja.`,
    suggestedWeight: start,
    suggestedSets: target.sets
  })
}

/**
 * Crea la sesión activa con pesos y repeticiones precargados a partir del historial
 * y de la recomendación de progresión. No modifica los datos del historial.
 */
export function createActiveSession(routine, sessions, limits, now = new Date()) {
  const exercises = routine.exerciseIds.map((exerciseId) => {
    const exercise = getExercise(exerciseId)
    const progression = getProgression(exercise, sessions, limits)
    const history = getExerciseHistory(sessions, exerciseId)
    const previous = history[history.length - 1] || null
    const weightChanged = previous && Math.abs((Number(previous.workingWeight) || 0) - progression.suggestedWeight) > 0.01
    const setCount = progression.suggestedSets
    const previousSets = previous?.sets || []
    const sets = Array.from({ length: setCount }, (_, index) => {
      const previousSet = previousSets[index]
      const reps = previousSet && !weightChanged ? Number(previousSet.reps) : exercise.target.repsMin
      return {
        weight: progression.suggestedWeight,
        reps: Math.max(1, Number(reps) || exercise.target.repsMin),
        done: false
      }
    })
    return { exerciseId, sets }
  })
  return {
    id: makeId('session'),
    routineId: routine.id,
    startedAt: now.toISOString(),
    exercises,
    currentIndex: 0,
    rest: null,
    pausedAt: null,
    pausedMs: 0
  }
}

export function makeId(prefix = 'id') {
  const random = Math.random().toString(36).slice(2, 9)
  return `${prefix}_${Date.now().toString(36)}_${random}`
}
