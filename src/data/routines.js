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
    subtitle: 'Rutina principal · Lunes, miércoles y viernes',
    description:
      'Sesión de cuerpo completo de 9 ejercicios para repetir en días no consecutivos (lunes, miércoles y viernes, 45–60 min). Montaje inicial: dos mancuernas con 1,5 kg por lado (3 kg en discos + barra). Los discos de 2 kg quedan reservados para la progresión (4 kg en discos por mancuerna). Durante la primera semana realiza 2 sesiones y desde la segunda pasa a 3 si te recuperas bien.',
    shortDescription:
      '9 ejercicios en días no consecutivos (45–60 min). La primera semana, 2 sesiones; desde la segunda, 3 si te recuperas bien.',
    estimatedMin: 50,
    exerciseIds: [
      'goblet-squat',
      'db-floor-press',
      'db-one-arm-row',
      'db-rdl',
      'reverse-lunge',
      'db-ohp',
      'db-alt-curl',
      'calf-raise',
      'dead-bug'
    ]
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

export const WARMUP_STEPS = [
  {
    name: 'Marcha en el sitio',
    duration: '2 minutos',
    detail: 'Camina sin desplazarte, levantando ligeramente las rodillas y moviendo los brazos.'
  },
  {
    name: 'Círculos de hombros y brazos',
    duration: '1 minuto',
    detail: 'Haz 10 círculos hacia adelante y 10 hacia atrás. Después realiza movimientos suaves de brazos.'
  },
  {
    name: 'Bisagra de cadera sin peso',
    duration: '1 minuto',
    detail: 'Lleva la cadera hacia atrás manteniendo la espalda neutra, como preparación para el peso muerto rumano. Haz 10 repeticiones.'
  },
  {
    name: 'Sentadillas sin peso',
    duration: '1 minuto',
    detail: 'Haz 10 repeticiones controladas, sin bajar más de lo que te resulte cómodo.'
  },
  {
    name: 'Zancadas hacia atrás suaves',
    duration: '1 minuto',
    detail: 'Haz 5 por pierna, con un movimiento corto y controlado. Puedes apoyarte en una pared.'
  },
  {
    name: 'Flexiones contra la pared',
    duration: '1 minuto',
    detail: 'Haz 8–10 repeticiones suaves para preparar pecho, hombros y brazos.'
  }
]

export const PREP_STEPS = [
  { name: 'Sentadilla goblet', detail: '8 repeticiones sin peso.' },
  { name: 'Press de pecho', detail: '8 repeticiones con las barras vacías o la configuración más ligera.' },
  { name: 'Peso muerto rumano', detail: '8 repeticiones sin peso.' }
]

export const SESSION_FLOW = [
  { phase: 'Calentamiento', detail: '7–8 minutos · Movilidad y activación' },
  { phase: 'Preparación específica', detail: '2–4 minutos · Repeticiones suaves de práctica' },
  { phase: 'Entrenamiento Full Body', detail: 'Ejercicios, series y cargas de tu programa' },
  { phase: 'Vuelta a la calma', detail: '2–3 minutos · Caminar suavemente y recuperar la respiración' }
]

export const WARMUP = WARMUP_STEPS.map((step) => `${step.name} (${step.duration}): ${step.detail}`)

export const PROGRAM = [
  { week: 1, days: 2, goal: 'Aprender los movimientos (2 sesiones)' },
  { week: 2, days: 3, goal: 'Pasar a 3 días si te recuperas bien' },
  { week: 3, days: 3, goal: 'Adaptarse al volumen' },
  { week: 4, days: 3, goal: 'Mejorar repeticiones' },
  { week: 5, days: 3, goal: 'Progresar gradualmente' },
  { week: 6, days: 3, goal: 'Evaluar resultados' }
]
