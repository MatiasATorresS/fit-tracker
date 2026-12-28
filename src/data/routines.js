/**
 * Plan actual: una sola rutina de cuerpo completo (Full Body) para repetir
 * tres veces por semana en días no consecutivos.
 * Las rutinas A, B y C quedan como archivo para poder leer sesiones antiguas.
 */
export const ROUTINES = [
  {
    id: 'FB',
    name: 'Full Body',
    title: 'Cuerpo completo',
    subtitle: 'Rutina principal · 3 veces por semana',
    description:
      'La misma sesión de cuerpo completo para repetir en días no consecutivos (por ejemplo, lunes, miércoles y viernes). Trabaja cuádriceps, isquiotibiales y glúteos, pecho, espalda, hombros, bíceps, tríceps y abdomen. Empieza con 2 series por ejercicio y cargas manejables; la app sumará repeticiones y peso según tu rendimiento real.',
    estimatedMin: 40,
    exerciseIds: ['goblet-squat', 'db-rdl', 'pushups', 'db-one-arm-row', 'db-ohp', 'db-alt-curl', 'db-overhead-triceps', 'dead-bug']
  },
  {
    id: 'A',
    name: 'Rutina A',
    title: 'Empuje y cuádriceps',
    subtitle: 'Plan anterior',
    archived: true,
    description: 'Rutina del plan anterior. Se conserva para consultar el historial de sesiones ya registradas.',
    estimatedMin: 50,
    exerciseIds: ['goblet-squat', 'pushups', 'db-rdl', 'db-ohp', 'barbell-row', 'db-alt-curl', 'calf-raise', 'plank']
  },
  {
    id: 'B',
    name: 'Rutina B',
    title: 'Bisagra y tracción',
    subtitle: 'Plan anterior',
    archived: true,
    description: 'Rutina del plan anterior. Se conserva para consultar el historial de sesiones ya registradas.',
    estimatedMin: 55,
    exerciseIds: ['barbell-deadlift', 'db-floor-press', 'db-one-arm-row', 'reverse-lunge', 'barbell-ohp', 'db-overhead-triceps', 'barbell-curl', 'side-plank']
  },
  {
    id: 'C',
    name: 'Rutina C',
    title: 'Fuerza y control',
    subtitle: 'Plan anterior',
    archived: true,
    description: 'Rutina del plan anterior. Se conserva para consultar el historial de sesiones ya registradas.',
    estimatedMin: 50,
    exerciseIds: ['barbell-squat', 'kb-rdl', 'diamond-pushups', 'kb-one-arm-row', 'db-lateral-raise', 'db-hammer-curl', 'single-leg-calf-raise', 'dead-bug']
  }
]

export const ROUTINE_MAP = Object.fromEntries(ROUTINES.map((routine) => [routine.id, routine]))

/** Rutinas disponibles en el plan actual (sin las archivadas). */
export const ACTIVE_ROUTINES = ROUTINES.filter((routine) => !routine.archived)

export const MAIN_ROUTINE_ID = 'FB'

/** Con una sola rutina principal, la próxima sesión siempre es Full Body. */
export function getRoutine(id) {
  return ROUTINE_MAP[id] || null
}

export function getNextRoutineId() {
  return MAIN_ROUTINE_ID
}

/** Semana sugerida: lunes, miércoles y viernes; el resto es descanso o actividad ligera. */
export const WEEK_PLAN = [
  { day: 'Lunes', label: 'Full Body' },
  { day: 'Martes', label: 'Descanso' },
  { day: 'Miércoles', label: 'Full Body' },
  { day: 'Jueves', label: 'Descanso' },
  { day: 'Viernes', label: 'Full Body' },
  { day: 'Sábado', label: 'Descanso o actividad ligera' },
  { day: 'Domingo', label: 'Descanso' }
]
