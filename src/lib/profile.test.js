import { describe, expect, it } from 'vitest'
import { DEFAULT_PROFILE } from './storage.js'
import { getWeightDelta, getWeightSeries, optionLabel, GOAL_OPTIONS } from './profile.js'

describe('perfil y peso corporal', () => {
  it('sin mediciones, el gráfico solo muestra el peso inicial', () => {
    const series = getWeightSeries(DEFAULT_PROFILE, [])
    expect(series).toEqual([{ label: 'Inicial', value: 50, date: null }])
    expect(getWeightDelta(DEFAULT_PROFILE)).toBe(0)
  })

  it('añade las mediciones en orden y calcula la diferencia con el peso inicial', () => {
    const log = [
      { id: 'w1', date: '2026-02-01T08:00:00.000Z', kg: 50.5 },
      { id: 'w2', date: '2026-02-08T08:00:00.000Z', kg: 51.2 }
    ]
    const profile = { ...DEFAULT_PROFILE, weightKg: 51.2 }
    const series = getWeightSeries(profile, log)
    expect(series).toHaveLength(3)
    expect(series[0].label).toBe('Inicial')
    expect(series[2].value).toBe(51.2)
    expect(getWeightDelta(profile)).toBe(1.2)
  })

  it('muestra la etiqueta legible de una opción del perfil', () => {
    expect(optionLabel(GOAL_OPTIONS, 'muscle')).toBe('Ganar masa muscular')
    expect(optionLabel(GOAL_OPTIONS, 'otro')).toBe('')
  })
})
