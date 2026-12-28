export const ROUTINES = [
  {
    id: 'A',
    name: 'Rutina A',
    title: 'Empuje y cuádriceps',
    subtitle: 'Cuerpo completo',
    description:
      'Sesión para arrancar la semana con fuerza. Prioriza sentadilla, empuje y tracción, y termina con brazos, pantorrillas y core.',
    estimatedMin: 50,
    exerciseIds: [
      'goblet-squat',
      'pushups',
      'db-rdl',
      'db-ohp',
      'barbell-row',
      'db-alt-curl',
      'calf-raise',
      'plank'
    ]
  },
  {
    id: 'B',
    name: 'Rutina B',
    title: 'Bisagra y tracción',
    subtitle: 'Cuerpo completo',
    description:
      'Trabajo de cadena posterior con peso muerto, tracción unilateral y trabajo de tríceps. Ideal como segunda sesión de la semana.',
    estimatedMin: 55,
    exerciseIds: [
      'barbell-deadlift',
      'db-floor-press',
      'db-one-arm-row',
      'reverse-lunge',
      'barbell-ohp',
      'db-overhead-triceps',
      'barbell-curl',
      'side-plank'
    ]
  },
  {
    id: 'C',
    name: 'Rutina C',
    title: 'Fuerza y control',
    subtitle: 'Cuerpo completo',
    description:
      'Sentadilla con barra, bisagra con kettlebell y ejercicios de control. Cierra el ciclo antes de volver a la Rutina A.',
    estimatedMin: 50,
    exerciseIds: [
      'barbell-squat',
      'kb-rdl',
      'diamond-pushups',
      'kb-one-arm-row',
      'db-lateral-raise',
      'db-hammer-curl',
      'single-leg-calf-raise',
      'dead-bug'
    ]
  }
]

export const ROUTINE_MAP = Object.fromEntries(ROUTINES.map((routine) => [routine.id, routine]))

export function getRoutine(id) {
  return ROUTINE_MAP[id] || null
}

export function getNextRoutineId(lastRoutineId) {
  if (!lastRoutineId) return 'A'
  const index = ROUTINES.findIndex((routine) => routine.id === lastRoutineId)
  if (index === -1) return 'A'
  return ROUTINES[(index + 1) % ROUTINES.length].id
}
