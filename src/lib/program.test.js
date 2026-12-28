import { describe, expect, it } from 'vitest'
import { getProgramWeek } from './program.js'

const first = [{ routineId: 'FB', startedAt: new Date(2027, 0, 6, 18).toISOString() }]

describe('programa de 6 semanas', () => {
  it('sin sesiones es la semana 1 con 2 días', () => {
    expect(getProgramWeek([])).toMatchObject({ week: 1, days: 2 })
  })

  it('pasa a 3 días desde la segunda semana', () => {
    expect(getProgramWeek(first, new Date(2027, 0, 10))).toMatchObject({ week: 1, days: 2 })
    expect(getProgramWeek(first, new Date(2027, 0, 11))).toMatchObject({ week: 2, days: 3 })
  })

  it('marca el programa como terminado después de la semana 6', () => {
    expect(getProgramWeek(first, new Date(2027, 1, 15))).toMatchObject({ week: 7, days: 3, finished: true })
  })
})
