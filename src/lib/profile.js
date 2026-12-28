import { formatShortDate } from './dates.js'

export const SEX_OPTIONS = [
  { value: 'male', label: 'Masculino' },
  { value: 'female', label: 'Femenino' },
  { value: 'other', label: 'Prefiero no decirlo' }
]

export const GOAL_OPTIONS = [
  { value: 'muscle', label: 'Ganar masa muscular' },
  { value: 'strength', label: 'Ganar fuerza' },
  { value: 'conditioning', label: 'Mejorar condición física' },
  { value: 'maintain', label: 'Mantener y moverme' }
]

export const LEVEL_OPTIONS = [
  { value: 'beginner', label: 'Principiante / regreso progresivo' },
  { value: 'intermediate', label: 'Intermedio' },
  { value: 'advanced', label: 'Avanzado' }
]

export const PLACE_OPTIONS = [
  { value: 'home', label: 'En casa' },
  { value: 'gym', label: 'Gimnasio' }
]

export function optionLabel(options, value) {
  return options.find((option) => option.value === value)?.label || ''
}

/**
 * Puntos para el gráfico de peso: el peso inicial registrado y después cada
 * medición añadida, de la más antigua a la más reciente.
 */
export function getWeightSeries(profile, weightLog) {
  return [
    { label: 'Inicial', value: profile.initialWeightKg, date: null },
    ...weightLog.map((entry) => ({ label: formatShortDate(entry.date), value: entry.kg, date: entry.date }))
  ]
}

/** Diferencia entre el peso actual y el peso inicial registrado. */
export function getWeightDelta(profile) {
  return Math.round((profile.weightKg - profile.initialWeightKg) * 10) / 10
}
