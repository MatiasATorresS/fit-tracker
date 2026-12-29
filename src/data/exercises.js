export const EQUIPMENT = {
  dumbbells: { label: 'Mancuernas', plural: 'mancuernas' },
  barbell: { label: 'Barra', plural: 'barra' },
  kettlebell: { label: 'Kettlebell', plural: 'kettlebell' },
  bodyweight: { label: 'Peso corporal', plural: 'peso corporal' }
}

export const MUSCLES = {
  chest: { label: 'Pecho', short: 'Pecho' },
  back: { label: 'Espalda', short: 'Espalda' },
  shoulders: { label: 'Hombros', short: 'Hombros' },
  biceps: { label: 'Bíceps', short: 'Bíceps' },
  triceps: { label: 'Tríceps', short: 'Tríceps' },
  core: { label: 'Abdomen y zona media', short: 'Abdomen' },
  quads: { label: 'Cuádriceps', short: 'Cuádriceps' },
  hamstrings: { label: 'Isquiotibiales', short: 'Isquios' },
  glutes: { label: 'Glúteos', short: 'Glúteos' },
  calves: { label: 'Pantorrillas', short: 'Pantorrillas' }
}

export const MUSCLE_ORDER = [
  'chest',
  'back',
  'shoulders',
  'biceps',
  'triceps',
  'core',
  'quads',
  'hamstrings',
  'glutes',
  'calves'
]

export const LOAD_TYPES = {
  per_hand: 'Peso por mancuerna',
  single: 'Peso de la mancuerna',
  total: 'Peso total',
  bodyweight: 'Peso corporal'
}

export const EXERCISES = [
  {
    id: 'goblet-squat',
    name: 'Sentadilla goblet',
    primary: 'quads',
    secondary: ['glutes', 'core'],
    equipment: 'dumbbells',
    loadType: 'single',
    art: 'goblet-squat',
    video: { youtubeId: 'GU6SCK6PV18', title: 'Sentadilla copa - TUTORIAL', channel: 'Prowellness' },
    level: 'Principiante',
    initialWeight: 3,
    weightNote: '3 kg en discos + barra',
    summary:
      'Una sentadilla profunda y estable. Sostén una mancuerna (3 kg en discos + barra) con ambas manos frente al pecho; baja controladamente y vuelve a subir.',
    steps: [
      'De pie, pies algo más separados que los hombros y puntas ligeramente hacia fuera.',
      'Sujeta la mancuerna pegada al pecho con ambas manos, codos apuntando hacia abajo.',
      'Inhala, lleva la cadera atrás y flexiona las rodillas como si fueras a sentarte en una silla.',
      'Baja hasta donde puedas mantener la espalda recta y los talones en el suelo.',
      'Empuja el suelo con toda la planta, exhala y sube apretando glúteos y abdomen.'
    ],
    tips: [
      'Mantén el pecho alto y la mirada al frente o ligeramente abajo.',
      'Si la sentadilla con mancuerna es muy exigente, empieza con la sentadilla a peso corporal.',
      'Sube el peso solo cuando completes todas las series con el rango alto de repeticiones y técnica limpia.'
    ],
    mistakes: [
      'Que las rodillas se vayan hacia dentro al subir.',
      'Levantar los talones o redondear la espalda baja.',
      'Separar la mancuerna del pecho y cargar la zona lumbar.'
    ],
    target: { sets: 2, repsMin: 10, repsMax: 12, restSec: 120, unit: 'reps' }
  },
  {
    id: 'pushups',
    name: 'Flexiones',
    primary: 'chest',
    secondary: ['triceps', 'shoulders', 'core'],
    equipment: 'bodyweight',
    loadType: 'bodyweight',
    art: 'pushup',
    level: 'Principiante',
    easier: 'incline-pushups',
    summary:
      'El ejercicio de empuje por excelencia en casa. Trabaja pecho, tríceps y hombros mientras el abdomen mantiene el cuerpo firme como una tabla.',
    steps: [
      'Apoya manos algo más separadas que los hombros y colócate en posición de plancha alta.',
      'Alinea cabeza, cadera y talones; aprieta glúteos y abdomen.',
      'Baja el pecho de forma controlada hasta que quede a un puño del suelo.',
      'Los codos deben formar unos 45 grados con el torso, no abrirse totalmente.',
      'Empuja el suelo y vuelve arriba sin perder la alineación.'
    ],
    tips: [
      'Si no llegas a completar las repeticiones con buena técnica, apoya las rodillas o eleva las manos en una superficie firme.',
      'Calidad antes que cantidad: es mejor hacer 6 repeticiones perfectas que 15 con la cadera caída.',
      'Aprieta los glúteos durante todo el movimiento para proteger la zona lumbar.'
    ],
    mistakes: [
      'Hundir la cadera o levantarla como si fuera una montaña.',
      'Bajar solo la cabeza y no el pecho.',
      'Abrir los codos en forma de T y sobrecargar los hombros.'
    ],
    target: { sets: 2, repsMin: 6, repsMax: 12, restSec: 75, unit: 'reps' }
  },
  {
    id: 'db-rdl',
    name: 'Peso muerto rumano',
    primary: 'hamstrings',
    secondary: ['glutes', 'back', 'core'],
    equipment: 'dumbbells',
    loadType: 'per_hand',
    art: 'db-rdl',
    video: { youtubeId: 'yxLk9X5C7RU', title: 'Peso Muerto Rumano Con Mancuernas - Sin Dolor De Espalda', channel: 'DrVíctorLópez' },
    level: 'Principiante',
    initialWeight: 3,
    weightNote: '3 kg en discos por mancuerna',
    summary:
      'Lleva la cadera hacia atrás manteniendo la espalda neutra. Baja las mancuernas cerca de tus piernas. Peso inicial: 3 kg en discos por mancuerna.',
    steps: [
      'De pie, sujeta una mancuerna en cada mano delante de los muslos, palmas hacia ti.',
      'Con las rodillas ligeramente flexionadas, lleva la cadera hacia atrás manteniendo la espalda recta.',
      'Desliza las mancuernas pegadas a las piernas; notarás un estiramiento en la parte trasera del muslo.',
      'Baja hasta media espinilla o hasta donde puedas mantener la espalda neutra.',
      'Aprieta glúteos y empuja la cadera hacia delante para volver a la posición inicial.'
    ],
    tips: [
      'El movimiento lo inicia la cadera, no las rodillas: es una bisagra, no una sentadilla.',
      'Mantén el cuello en línea con la espalda; mira al suelo unos metros delante.',
      'Si notas más trabajo en la espalda baja que en los isquios, reduce el recorrido y acerca más el peso al cuerpo.'
    ],
    mistakes: [
      'Redondear la espalda para bajar más.',
      'Flexionar demasiado las rodillas y convertir el ejercicio en una sentadilla.',
      'Separar las mancuernas del cuerpo durante el descenso.'
    ],
    target: { sets: 2, repsMin: 10, repsMax: 12, restSec: 90, unit: 'reps' }
  },
  {
    id: 'db-ohp',
    name: 'Press de hombros',
    primary: 'shoulders',
    secondary: ['triceps', 'core'],
    equipment: 'dumbbells',
    loadType: 'per_hand',
    art: 'db-ohp',
    video: { youtubeId: 'o5M9RZ-vWrc', title: 'PRESS MILITAR con Mancuernas 🏋️‍♂️ Mejora tu Técnica', channel: 'HSNstore.com' },
    level: 'Principiante',
    initialWeight: 0,
    weightNote: 'Barras vacías, sin discos',
    summary:
      'Empuja las barras desde los hombros hacia arriba sin arquear la espalda. Peso inicial: barras vacías, sin discos.',
    steps: [
      'De pie, pies a la anchura de la cadera y mancuernas a la altura de los hombros, palmas al frente.',
      'Aprieta abdomen y glúteos para evitar arquear la espalda.',
      'Empuja las mancuernas hacia arriba hasta casi extender los codos.',
      'Las muñecas quedan alineadas con los antebrazos y los codos ligeramente delante.',
      'Baja de forma controlada hasta la altura de los hombros.'
    ],
    tips: [
      'Si necesitas impulso con las piernas para subir el peso, es demasiado pesado.',
      'Exhala al empujar y mantén las costillas hacia abajo.',
      'Puedes hacerlo sentado si te falta estabilidad, pero de pie trabajarás más el core.'
    ],
    mistakes: [
      'Arquear la zona lumbar para completar el recorrido.',
      'Abrir demasiado los codos hacia los lados.',
      'Bajar el peso de golpe en lugar de controlarlo.'
    ],
    target: { sets: 1, repsMin: 8, repsMax: 12, restSec: 75, unit: 'reps' }
  },
  {
    id: 'barbell-row',
    name: 'Remo con barra',
    primary: 'back',
    secondary: ['biceps', 'shoulders', 'core'],
    equipment: 'barbell',
    loadType: 'total',
    art: 'barbell-row',
    level: 'Intermedio',
    summary:
      'Tracción horizontal que construye una espalda fuerte y equilibra los empujes. También trabaja bíceps y la musculatura que estabiliza la columna.',
    steps: [
      'De pie, pies a la anchura de la cadera, sujeta la barra con las manos algo más separadas que los hombros.',
      'Lleva la cadera atrás y flexiona un poco las rodillas hasta inclinar el torso unos 45 grados.',
      'Mantén la espalda recta, el abdomen firme y el cuello en línea con la columna.',
      'Tira de la barra hacia el abdomen bajo, llevando los codos hacia atrás y juntando los omóplatos.',
      'Baja la barra de forma controlada hasta estirar los brazos sin perder la posición del torso.'
    ],
    tips: [
      'Piensa en llevar los codos hacia la cadera, no en tirar solo con las manos.',
      'Si la espalda se redondea, baja el peso o usa la versión con mancuerna a una mano.',
      'No des impulso con el torso: el movimiento debe ser limpio y controlado.'
    ],
    mistakes: [
      'Balancear el cuerpo hacia atrás para ayudar a subir la barra.',
      'Tirar hacia el pecho en lugar de hacia el abdomen.',
      'Encoger los hombros hacia las orejas.'
    ],
    target: { sets: 3, repsMin: 8, repsMax: 12, restSec: 90, unit: 'reps' }
  },
  {
    id: 'db-alt-curl',
    name: 'Curl de bíceps',
    primary: 'biceps',
    secondary: ['shoulders', 'core'],
    equipment: 'dumbbells',
    loadType: 'per_hand',
    art: 'alt-curl',
    video: { youtubeId: 'OLF39uJo9YM', title: 'Bíceps Alterno con Mancuernas', channel: 'Zonapablo' },
    level: 'Principiante',
    initialWeight: 0,
    weightNote: 'Probar barras vacías; después 3 kg en discos',
    summary:
      'Flexiona los codos manteniéndolos cerca del torso. No balancees el cuerpo. Prueba primero con barras vacías; después con una mancuerna cargada de 3 kg en discos (8 repeticiones de prueba).',
    steps: [
      'De pie o sentado, una mancuerna en cada mano con los brazos extendidos y las palmas hacia delante.',
      'Sin mover los codos hacia atrás ni balancear el torso, flexiona un codo y sube la mancuerna.',
      'Gira la palma ligeramente hacia el hombro en la parte alta y aprieta el bíceps.',
      'Baja despacio hasta casi extender el brazo y repite con el otro lado.',
      'Completa el número de repeticiones indicado con cada brazo.'
    ],
    tips: [
      'Mantén los codos pegados al costado; solo se mueve el antebrazo.',
      'Baja en 2-3 segundos: la fase excéntrica es muy valiosa.',
      'Si te balanceas, reduce el peso o haz el curl sentado.'
    ],
    mistakes: [
      'Usar el impulso de la cadera para subir el peso.',
      'Balancear los codos hacia delante y atrás.',
      'Hacer medias repeticiones por usar demasiado peso.'
    ],
    target: { sets: 1, repsMin: 10, repsMax: 12, restSec: 60, unit: 'reps' }
  },
  {
    id: 'calf-raise',
    name: 'Elevaciones de pantorrillas',
    primary: 'calves',
    secondary: [],
    equipment: 'bodyweight',
    loadType: 'bodyweight',
    art: 'calf-raise',
    video: { youtubeId: 'iBLMXdrnQWU', title: '¿Cómo hacer elevación de talones (pantorrilla parado)?', channel: 'evolutionrealmx' },
    level: 'Principiante',
    initialWeight: 0,
    weightNote: 'Sin peso',
    summary:
      'Eleva los talones, mantén brevemente la posición y baja lentamente. Se realiza sin peso.',
    steps: [
      'De pie, pies a la anchura de la cadera, con una mancuerna en cada mano (o una sola, apoyando la otra mano en la pared).',
      'Empuja el peso sobre la zona del dedo gordo y sube los talones lo más alto posible.',
      'Mantén un segundo arriba apretando las pantorrillas.',
      'Baja los talones de forma lenta y controlada hasta el suelo.',
      'Repite manteniendo las rodillas casi rectas, sin bloquearlas.'
    ],
    tips: [
      'Puedes hacerlo sobre el borde de un escalón firme para ganar recorrido, sujetándote a la pared.',
      'Si te cuesta mantener el equilibrio, usa una sola mancuerna y apóyate en la pared.',
      'No rebotes: pausa abajo y controla cada repetición.'
    ],
    mistakes: [
      'Rebotar los talones contra el suelo.',
      'Doblar las rodillas para ayudarse.',
      'Hacer repeticiones muy cortas sin llegar arriba del todo.'
    ],
    target: { sets: 2, repsMin: 12, repsMax: 15, restSec: 60, unit: 'reps' }
  },
  {
    id: 'plank',
    name: 'Plancha frontal',
    primary: 'core',
    secondary: ['shoulders', 'glutes', 'back'],
    equipment: 'bodyweight',
    loadType: 'bodyweight',
    art: 'plank',
    level: 'Principiante',
    summary:
      'Isométrico fundamental para aprender a mantener el tronco firme. Un abdomen fuerte protege la espalda en el resto de ejercicios.',
    steps: [
      'Apoya antebrazos en el suelo, codos justo debajo de los hombros.',
      'Extiende las piernas y apoya las puntas de los pies; separa un poco los pies para ganar estabilidad.',
      'Alinea cabeza, hombros, cadera y talones; mete ligeramente la pelvis.',
      'Aprieta abdomen y glúteos, y empuja los antebrazos contra el suelo.',
      'Respira con normalidad y mantén la posición hasta completar los segundos indicados.'
    ],
    tips: [
      'Cuenta los segundos con el temporizador del entrenamiento; aquí las repeticiones son segundos.',
      'Si se hunde la cadera, apoya las rodillas o reduce el tiempo.',
      'Mejor 20 segundos perfectos que 60 con la espalda arqueada.'
    ],
    mistakes: [
      'Hundir la zona lumbar.',
      'Levantar demasiado la cadera.',
      'Aguantar la respiración.'
    ],
    target: { sets: 3, repsMin: 20, repsMax: 45, restSec: 60, unit: 'seg' }
  },
  {
    id: 'db-floor-press',
    name: 'Press de pecho en suelo',
    primary: 'chest',
    secondary: ['triceps', 'shoulders'],
    equipment: 'dumbbells',
    loadType: 'per_hand',
    art: 'floor-press',
    video: { youtubeId: 'aHZuTZBrRAs', title: 'Floor press con mancuernas: lo que NADIE te explica', channel: 'Sergio Tejeda' },
    level: 'Principiante',
    initialWeight: 3,
    weightNote: '3 kg en discos por mancuerna',
    summary:
      'Acuéstate boca arriba, empuja ambas mancuernas hacia arriba y baja lentamente. No necesitas banco. Peso inicial: 3 kg en discos por mancuerna.',
    steps: [
      'Túmbate boca arriba con las rodillas flexionadas y los pies apoyados.',
      'Sujeta una mancuerna en cada mano a la altura del pecho, codos a unos 45 grados del torso.',
      'Empuja las mancuernas hacia arriba hasta extender los codos, sin chocarlas entre sí.',
      'Baja despacio hasta que la parte posterior de los brazos toque suavemente el suelo.',
      'Haz una pausa breve abajo y vuelve a empujar.'
    ],
    tips: [
      'Aprieta los omóplatos contra el suelo durante todo el movimiento.',
      'La pausa abajo evita el rebote y protege los hombros.',
      'Si un lado se atasca, baja el peso de ambas mancuernas.'
    ],
    mistakes: [
      'Rebotar los codos contra el suelo.',
      'Arquear en exceso la espalda baja.',
      'Bajar las mancuernas hacia la barriga en lugar de hacia el pecho.'
    ],
    target: { sets: 2, repsMin: 8, repsMax: 12, restSec: 90, unit: 'reps' }
  },
  {
    id: 'db-one-arm-row',
    name: 'Remo a un brazo',
    primary: 'back',
    secondary: ['biceps', 'core'],
    equipment: 'dumbbells',
    loadType: 'single',
    art: 'one-arm-row',
    video: { youtubeId: '9J9FdHOzt0M', title: 'remo a una mano con mancuerna', channel: 'Fitness Consciente' },
    level: 'Principiante',
    initialWeight: 3,
    weightNote: '3 kg en discos + barra',
    summary:
      'Apoya una mano en una superficie estable y lleva la mancuerna hacia la cadera. Haz ambos lados. Peso inicial: 3 kg en discos + barra.',
    steps: [
      'Coloca una mancuerna en el suelo y adopta una posición de bisagra: pies a la anchura de la cadera, rodillas algo flexionadas y torso inclinado.',
      'Apoya la mano libre sobre una silla firme o en tu propio muslo para estabilizarte.',
      'Coge la mancuerna con la mano contraria y deja el brazo extendido hacia el suelo.',
      'Tira del peso hacia la cadera, llevando el codo hacia atrás y pegándolo al costado.',
      'Baja de forma controlada hasta estirar el brazo y repite. Cambia de lado al terminar.'
    ],
    tips: [
      'No gires el torso para subir más peso: el hombro se queda mirando al suelo.',
      'Piensa en llevar el codo hacia el bolsillo trasero.',
      'Haz todas las repeticiones de un lado y luego las del otro; en el registro cuenta cada lado por separado.'
    ],
    mistakes: [
      'Redondear la espalda baja.',
      'Encoger el hombro hacia la oreja.',
      'Tirar con el bíceps y no llevar el codo hacia atrás.'
    ],
    target: { sets: 2, repsMin: 10, repsMax: 12, restSec: 75, unit: 'reps' }
  },
  {
    id: 'barbell-deadlift',
    name: 'Peso muerto con barra',
    primary: 'back',
    secondary: ['glutes', 'hamstrings', 'core', 'quads'],
    equipment: 'barbell',
    loadType: 'total',
    art: 'deadlift',
    level: 'Intermedio',
    easier: 'kb-rdl',
    summary:
      'Levantamiento fundamental que entrena la cadena posterior y la espalda en conjunto. Con 15 kg disponibles es perfecto para aprender el patrón con control.',
    steps: [
      'Colócate con los pies a la anchura de la cadera y la barra sobre el centro del pie.',
      'Flexiona la cadera y las rodillas para coger la barra con las manos justo fuera de las piernas.',
      'Antes de tirar: pecho alto, espalda recta, hombros ligeramente por delante de la barra y abdomen firme.',
      'Empuja el suelo con los pies y sube extendiendo cadera y rodillas a la vez, manteniendo la barra pegada al cuerpo.',
      'Arriba, aprieta glúteos sin arquear la espalda. Baja llevando la cadera atrás y flexiona las rodillas al pasar la barra.'
    ],
    tips: [
      'Empieza con poco peso y ensaya la bisagra: la técnica manda más que los kilos.',
      'Si la espalda se redondea, para la serie: mejor usar el peso muerto rumano con kettlebell mientras aprendes.',
      'Respira profundo antes de cada repetición y exhala al pasar la parte más difícil.'
    ],
    mistakes: [
      'Redondear la espalda baja al arrancar la barra.',
      'Empezar con la cadera demasiado baja y convertir el movimiento en una sentadilla.',
      'Alejar la barra de las piernas.'
    ],
    target: { sets: 3, repsMin: 6, repsMax: 10, restSec: 120, unit: 'reps' }
  },
  {
    id: 'reverse-lunge',
    name: 'Zancadas hacia atrás',
    primary: 'quads',
    secondary: ['glutes', 'hamstrings', 'core'],
    equipment: 'bodyweight',
    loadType: 'bodyweight',
    art: 'lunge',
    video: { youtubeId: 'AwuvpYKe32c', title: 'Zancada atrás', channel: 'trainido' },
    level: 'Principiante',
    initialWeight: 0,
    weightNote: 'Sin peso',
    summary:
      'Retrocede una pierna, flexiona ambas rodillas y vuelve a subir. Puedes apoyarte en una pared para equilibrarte. Se realiza sin peso.',
    steps: [
      'De pie, pies a la anchura de la cadera. Puedes apoyar una mano en la pared para equilibrarte.',
      'Da un paso amplio hacia atrás con una pierna y baja el cuerpo en vertical.',
      'La rodilla de delante queda alineada con el pie; la de atrás baja cerca del suelo.',
      'Empuja con el talón de la pierna delantera para volver a la posición inicial.',
      'Repite con la otra pierna hasta completar 8 repeticiones por pierna.'
    ],
    tips: [
      'Mira al frente y mantén el torso erguido; no des pasos laterales.',
      'Apóyate ligeramente en la pared si te cuesta equilibrarte.',
      'Cuenta las repeticiones por pierna.'
    ],
    mistakes: [
      'Dar un paso demasiado corto y cargar la rodilla.',
      'Inclinar el torso hacia delante.',
      'Que la rodilla delantera se hunda hacia dentro.'
    ],
    target: { sets: 1, repsMin: 8, repsMax: 8, restSec: 75, unit: 'reps' }
  },
  {
    id: 'barbell-ohp',
    name: 'Press de hombros con barra',
    primary: 'shoulders',
    secondary: ['triceps', 'core', 'back'],
    equipment: 'barbell',
    loadType: 'total',
    art: 'barbell-ohp',
    level: 'Intermedio',
    summary:
      'Empuje vertical con barra que involucra todo el tren superior y exige un abdomen firme para no arquear la espalda.',
    steps: [
      'De pie, pies a la anchura de la cadera y barra apoyada en la parte delantera de los hombros, manos algo más anchas que los hombros.',
      'Aprieta glúteos y abdomen; los antebrazos deben quedar verticales.',
      'Empuja la barra hacia arriba y ligeramente hacia atrás hasta que quede sobre la cabeza con los codos extendidos.',
      'Baja despacio hasta llevarla de nuevo a los hombros.',
      'Mantén el cuerpo firme durante todo el recorrido.'
    ],
    tips: [
      'Si la barra se va hacia delante, baja el peso y acerca la trayectoria a la cara.',
      'Puedes usar la versión con mancuernas si te resulta más cómoda.',
      'No uses las piernas para impulsarte: este ejercicio no es un push press.'
    ],
    mistakes: [
      'Arquear la espalda baja para completar el recorrido.',
      'Abrir los codos completamente hacia los lados.',
      'Perder el control en la bajada.'
    ],
    target: { sets: 3, repsMin: 8, repsMax: 12, restSec: 90, unit: 'reps' }
  },
  {
    id: 'db-overhead-triceps',
    name: 'Extensión de tríceps sobre la cabeza',
    primary: 'triceps',
    secondary: ['shoulders', 'core'],
    equipment: 'dumbbells',
    loadType: 'single',
    art: 'triceps-overhead',
    level: 'Principiante',
    summary:
      'Trabaja los tríceps en posición estirada, lo que ayuda a desarrollar la parte posterior del brazo. Con una sola mancuerna basta.',
    steps: [
      'De pie o sentado, sujeta una mancuerna con ambas manos y llévala por encima de la cabeza.',
      'Mantén los brazos cerca de la cabeza y los codos apuntando al frente.',
      'Flexiona los codos para bajar la mancuerna por detrás de la cabeza hasta donde puedas sin molestias.',
      'Extiende los codos para volver a la posición inicial apretando los tríceps.',
      'Mantén el abdomen firme y las costillas hacia abajo.'
    ],
    tips: [
      'Los codos se quedan quietos y apuntando al frente; solo se mueven los antebrazos.',
      'Empieza con poco peso: la posición por encima de la cabeza es exigente para los codos.',
      'Si notas molestias, reduce el recorrido o prueba la extensión de tríceps en el suelo.'
    ],
    mistakes: [
      'Abrir los codos hacia los lados.',
      'Arquear la espalda baja.',
      'Mover los hombros para ayudar a subir el peso.'
    ],
    target: { sets: 2, repsMin: 10, repsMax: 15, restSec: 60, unit: 'reps' }
  },
  {
    id: 'barbell-curl',
    name: 'Curl de bíceps con barra',
    primary: 'biceps',
    secondary: ['shoulders'],
    equipment: 'barbell',
    loadType: 'total',
    art: 'barbell-curl',
    level: 'Principiante',
    summary:
      'Curl con barra para trabajar ambos bíceps a la vez. Con la barra larga puedes usar más carga que con las mancuernas y aprovechar bien los discos.',
    steps: [
      'De pie, sujeta la barra con las palmas hacia arriba y las manos a la anchura de los hombros.',
      'Pega los codos al costado y mantén el torso erguido.',
      'Flexiona los codos y sube la barra hacia los hombros sin balancearte.',
      'Aprieta un instante arriba y baja la barra despacio hasta casi extender los brazos.',
      'Mantén el control en todas las repeticiones.'
    ],
    tips: [
      'Si la barra sube con impulso de cadera, baja el peso.',
      'Las muñecas deben quedar firmes y alineadas con los antebrazos.',
      'Con 15 kg disponibles, prioriza series limpias y una bajada controlada; cuando llegues al tope, añade repeticiones o series.'
    ],
    mistakes: [
      'Balancear el torso hacia atrás.',
      'Abrir los codos hacia delante.',
      'Soltar la barra de golpe abajo.'
    ],
    target: { sets: 2, repsMin: 10, repsMax: 12, restSec: 60, unit: 'reps' }
  },
  {
    id: 'side-plank',
    name: 'Plancha lateral',
    primary: 'core',
    secondary: ['shoulders', 'glutes', 'back'],
    equipment: 'bodyweight',
    loadType: 'bodyweight',
    art: 'side-plank',
    level: 'Principiante',
    summary:
      'Isométrico que refuerza los oblicuos y la estabilidad lateral de la cadera. Complementa la plancha frontal y protege la zona lumbar.',
    steps: [
      'Túmbate de lado con el antebrazo apoyado y el codo justo debajo del hombro.',
      'Flexiona las rodillas si necesitas una versión más sencilla; para la avanzada, extiende las piernas.',
      'Eleva la cadera hasta formar una línea recta entre cabeza, tronco y pies o rodillas.',
      'Aprieta abdomen y glúteos, y mantén la cadera alta durante los segundos indicados.',
      'Baja con control y cambia de lado.'
    ],
    tips: [
      'Cuenta los segundos como repeticiones; el objetivo es acumular tiempo con buena técnica.',
      'Si la cadera se hunde, apoya las rodillas o reduce el tiempo.',
      'Mantén el cuello relajado y la mirada al frente.'
    ],
    mistakes: [
      'Dejar caer la cadera hacia el suelo.',
      'Rotar el torso hacia delante o hacia atrás.',
      'Encoger el hombro de apoyo.'
    ],
    target: { sets: 2, repsMin: 20, repsMax: 40, restSec: 45, unit: 'seg' }
  },
  {
    id: 'barbell-squat',
    name: 'Sentadilla trasera con barra',
    primary: 'quads',
    secondary: ['glutes', 'hamstrings', 'core', 'back'],
    equipment: 'barbell',
    loadType: 'total',
    art: 'barbell-squat',
    level: 'Intermedio',
    easier: 'goblet-squat',
    summary:
      'El gran ejercicio de fuerza para piernas y glúteos. Con la barra larga y los discos disponibles puedes progresar en carga cuando la técnica esté consolidada.',
    steps: [
      'Coloca la barra sobre la parte alta de la espalda, no sobre el cuello, y sujétala con las manos algo más separadas que los hombros.',
      'De pie, pies a la anchura de los hombros o algo más, puntas ligeramente hacia fuera.',
      'Inhala, aprieta el abdomen y baja llevando la cadera atrás y abajo, con el pecho alto.',
      'Desciende al menos hasta que los muslos queden paralelos al suelo si tu movilidad lo permite.',
      'Empuja el suelo con toda la planta, exhala y sube manteniendo rodillas y torso estables.'
    ],
    tips: [
      'Antes de cargar la barra, domina la sentadilla goblet con kettlebell.',
      'Si no tienes soportes, pide ayuda para colocar la barra o apréndela primero con la barra vacía.',
      'No mires al techo: mantén la mirada al frente y el cuello neutro.'
    ],
    mistakes: [
      'Redondear la espalda baja o levantar los talones.',
      'Que las rodillas se derrumben hacia dentro.',
      'Apoyar la barra demasiado alta, sobre el cuello.'
    ],
    target: { sets: 3, repsMin: 8, repsMax: 12, restSec: 105, unit: 'reps' }
  },
  {
    id: 'kb-rdl',
    name: 'Peso muerto rumano con kettlebell',
    primary: 'hamstrings',
    secondary: ['glutes', 'back', 'core'],
    equipment: 'kettlebell',
    loadType: 'total',
    art: 'kb-rdl',
    level: 'Principiante',
    easier: 'db-rdl',
    summary:
      'Versión de la bisagra de cadera con kettlebell. El peso centrado y pegado al cuerpo ayuda a mantener el equilibrio y trabajar isquiotibiales y glúteos.',
    steps: [
      'De pie, sujeta la kettlebell con ambas manos delante de los muslos.',
      'Flexiona ligeramente las rodillas y lleva la cadera hacia atrás con la espalda recta.',
      'Deja que la kettlebell baje pegada a las piernas hasta notar el estiramiento en los isquiotibiales.',
      'Llega hasta media espinilla o hasta donde puedas mantener la espalda neutra.',
      'Aprieta glúteos y empuja la cadera hacia delante para volver arriba.'
    ],
    tips: [
      'La kettlebell se mantiene cerca del cuerpo en todo momento.',
      'Si la espalda se redondea, reduce el recorrido antes que forzar.',
      'Haz una pausa breve abajo para evitar el rebote.'
    ],
    mistakes: [
      'Convertirlo en una sentadilla flexionando demasiado las rodillas.',
      'Redondear la espalda para tocar el suelo.',
      'Balancear la kettlebell hacia delante y hacia atrás.'
    ],
    target: { sets: 3, repsMin: 10, repsMax: 12, restSec: 90, unit: 'reps' }
  },
  {
    id: 'diamond-pushups',
    name: 'Flexiones diamante',
    primary: 'triceps',
    secondary: ['chest', 'shoulders', 'core'],
    equipment: 'bodyweight',
    loadType: 'bodyweight',
    art: 'diamond-pushup',
    level: 'Intermedio',
    easier: 'incline-pushups',
    summary:
      'Variante de flexión con las manos juntas que aumenta el trabajo de tríceps y la parte interna del pecho. Es exigente: prioriza la técnica.',
    steps: [
      'Colócate en posición de plancha alta y junta las manos bajo el pecho formando un diamante con los índices y pulgares.',
      'Alinea cabeza, cadera y talones y aprieta el abdomen.',
      'Baja el pecho hacia las manos manteniendo los codos cerca del torso.',
      'Empuja el suelo hasta extender los codos sin perder la alineación.',
      'Si es demasiado difícil, apoya las rodillas o eleva las manos en una superficie firme.'
    ],
    tips: [
      'Empieza con pocas repeticiones: 3 series de 5 a 8 bien hechas ya son un gran estímulo.',
      'Si las muñecas molestan, usa la versión con manos elevadas o flexiones normales.',
      'Aprieta los tríceps arriba sin bloquear los codos con violencia.'
    ],
    mistakes: [
      'Abrir los codos hacia los lados.',
      'Hundir la cadera o adelantar la cabeza.',
      'Bajar solo un poco para sumar repeticiones.'
    ],
    target: { sets: 3, repsMin: 5, repsMax: 10, restSec: 75, unit: 'reps' }
  },
  {
    id: 'kb-one-arm-row',
    name: 'Remo con kettlebell a una mano',
    primary: 'back',
    secondary: ['biceps', 'core'],
    equipment: 'kettlebell',
    loadType: 'total',
    art: 'kb-one-arm-row',
    level: 'Principiante',
    summary:
      'Tracción unilateral con kettlebell que fortalece la espalda y el agarre. La posición de bisagra y el apoyo de la mano libre hacen el resto.',
    steps: [
      'Coloca la kettlebell en el suelo y adopta una bisagra de cadera con el torso inclinado y la espalda recta.',
      'Apoya la mano libre en una silla firme o en el muslo para estabilizarte.',
      'Coge la kettlebell por el asa con la otra mano y deja el brazo colgando.',
      'Tira del asa hacia la cadera llevando el codo hacia atrás y pegándolo al costado.',
      'Baja despacio hasta estirar el brazo, completa las repeticiones y cambia de lado.'
    ],
    tips: [
      'El asa debe subir hacia la cadera, no hacia el hombro.',
      'Mantén el cuello en línea con la espalda y el abdomen firme.',
      'Cuenta cada lado por separado; si usas una sola mano por serie, alterna en la siguiente.'
    ],
    mistakes: [
      'Rotar el torso para lanzar el peso hacia arriba.',
      'Redondear la espalda.',
      'Encoger el hombro y tirar solo con el brazo.'
    ],
    target: { sets: 3, repsMin: 10, repsMax: 12, restSec: 75, unit: 'reps' }
  },
  {
    id: 'db-lateral-raise',
    name: 'Elevaciones laterales con mancuernas',
    primary: 'shoulders',
    secondary: ['core'],
    equipment: 'dumbbells',
    loadType: 'per_hand',
    art: 'lateral-raise',
    level: 'Principiante',
    summary:
      'Aísla la parte lateral del hombro, clave para dar amplitud y estabilidad. Con mancuernas ligeras y control se trabaja muy bien.',
    steps: [
      'De pie, una mancuerna en cada mano a los costados y codos ligeramente flexionados.',
      'Sin balancear el cuerpo, eleva los brazos hacia los lados hasta la altura de los hombros.',
      'Las manos quedan ligeramente por delante del plano del cuerpo, como si vertieras una jarra.',
      'Haz una pausa breve arriba y baja las mancuernas despacio.',
      'Mantén los hombros lejos de las orejas durante todo el movimiento.'
    ],
    tips: [
      'No necesitas mucho peso: si te impulsas con la cadera, es demasiado.',
      'Imagina que empujas el suelo con los pies y alargas el cuello.',
      'Puedes hacerlas sentado para eliminar el impulso.'
    ],
    mistakes: [
      'Balancear el torso para subir los brazos.',
      'Elevar por encima de los hombros encogiendo el cuello.',
      'Usar un peso excesivo y perder el control en la bajada.'
    ],
    target: { sets: 3, repsMin: 12, repsMax: 15, restSec: 60, unit: 'reps' }
  },
  {
    id: 'db-hammer-curl',
    name: 'Curl martillo con mancuernas',
    primary: 'biceps',
    secondary: ['shoulders'],
    equipment: 'dumbbells',
    loadType: 'per_hand',
    art: 'hammer-curl',
    level: 'Principiante',
    summary:
      'Curl con agarre neutro que trabaja el bíceps y el braquial, aportando grosor al brazo y fuerza al agarre.',
    steps: [
      'De pie, una mancuerna en cada mano con las palmas mirándose entre sí y los brazos extendidos.',
      'Mantén los codos pegados al costado y el torso firme.',
      'Flexiona los codos y sube las mancuernas hasta cerca de los hombros sin girar las muñecas.',
      'Aprieta arriba y baja de forma controlada hasta casi extender los brazos.',
      'Puedes subir ambas a la vez o alternarlas.'
    ],
    tips: [
      'Las muñecas quedan neutras, como si sostuvieras dos martillos.',
      'No dejes caer el peso de golpe: controla los últimos centímetros.',
      'Si te balanceas, reduce el peso o haz el ejercicio sentado.'
    ],
    mistakes: [
      'Balancear el cuerpo hacia atrás.',
      'Separar los codos del torso.',
      'Girar las muñecas y convertirlo en un curl normal.'
    ],
    target: { sets: 2, repsMin: 10, repsMax: 15, restSec: 60, unit: 'reps' }
  },
  {
    id: 'single-leg-calf-raise',
    name: 'Elevación de talones a una pierna',
    primary: 'calves',
    secondary: [],
    equipment: 'bodyweight',
    loadType: 'bodyweight',
    art: 'single-calf-raise',
    level: 'Principiante',
    summary:
      'Versión unilateral de la elevación de talones. Aumenta la intensidad sin necesidad de peso extra y ayuda a corregir desequilibrios entre piernas.',
    steps: [
      'De pie, apoya una mano en la pared y levanta un pie del suelo, flexionando esa rodilla.',
      'Mantén la pierna de apoyo casi recta y el peso sobre la zona del dedo gordo.',
      'Sube el talón lo más alto posible y mantén un segundo arriba.',
      'Baja el talón despacio hasta el suelo sin dejarte caer.',
      'Completa las repeticiones y cambia de pierna.'
    ],
    tips: [
      'Si pierdes el equilibrio, apóyate más firmemente en la pared.',
      'Cuenta las repeticiones totales alternando piernas o haz todas de un lado y luego del otro.',
      'Cuando domines el rango completo, añade una pausa de 2 segundos abajo.'
    ],
    mistakes: [
      'Rebotar abajo para ayudar a subir.',
      'Doblar la rodilla de apoyo.',
      'Hacer repeticiones parciales.'
    ],
    target: { sets: 3, repsMin: 12, repsMax: 20, restSec: 60, unit: 'reps' }
  },
  {
    id: 'dead-bug',
    name: 'Dead bug',
    primary: 'core',
    secondary: ['back', 'glutes'],
    equipment: 'bodyweight',
    loadType: 'bodyweight',
    art: 'dead-bug',
    video: { youtubeId: 'aGy7ilK9rg4', title: 'TÉCNICA CORRECTA DEL BICHO MUERTO: Explicación sencilla.', channel: 'Moverse es fácil' },
    level: 'Principiante',
    initialWeight: 0,
    weightNote: 'Sin peso',
    summary:
      'Ejercicio de control motor en el que abdomen y zona media mantienen la espalda estable mientras brazos y piernas se mueven.',
    steps: [
      'Túmbate boca arriba con brazos extendidos hacia el techo y rodillas flexionadas a 90 grados sobre la cadera.',
      'Aprieta el abdomen y pega la espalda baja al suelo.',
      'Baja lentamente un brazo por detrás de la cabeza y la pierna contraria hacia delante, sin que la espalda se despegue.',
      'Vuelve al centro con control y repite con el brazo y la pierna opuestos.',
      'Cada movimiento completo con ambos lados cuenta como una repetición.'
    ],
    tips: [
      'Si la espalda baja se separa del suelo, reduce el recorrido de la pierna.',
      'Respira de forma continua; no aguantes el aire.',
      'Hazlo lento: el objetivo es el control, no la velocidad.'
    ],
    mistakes: [
      'Arquear la espalda baja al estirar la pierna.',
      'Mover brazos y piernas con impulso.',
      'Aguantar la respiración.'
    ],
    target: { sets: 2, repsMin: 8, repsMax: 8, restSec: 60, unit: 'reps' }
  },
  {
    id: 'bodyweight-squat',
    name: 'Sentadilla a peso corporal',
    primary: 'quads',
    secondary: ['glutes', 'core'],
    equipment: 'bodyweight',
    loadType: 'bodyweight',
    art: 'bodyweight-squat',
    level: 'Principiante',
    summary:
      'La base de todas las sentadillas. Perfecta para aprender el patrón, calentar o entrenar cuando aún no dominas la sentadilla con peso.',
    steps: [
      'De pie, pies a la anchura de los hombros y puntas ligeramente hacia fuera.',
      'Extiende los brazos al frente para equilibrarte.',
      'Lleva la cadera atrás y flexiona las rodillas manteniendo el pecho alto y la espalda recta.',
      'Baja hasta donde puedas sin levantar los talones; idealmente, muslos paralelos al suelo.',
      'Empuja con toda la planta y sube apretando glúteos.'
    ],
    tips: [
      'Puedes hacer una pausa de un segundo abajo para aumentar la dificultad.',
      'Cuando 3×15 repeticiones te resulten fáciles, pasa a la sentadilla goblet.',
      'Mantén las rodillas alineadas con los pies.'
    ],
    mistakes: [
      'Levantar los talones.',
      'Redondear la espalda al bajar.',
      'Que las rodillas se junten hacia dentro.'
    ],
    target: { sets: 3, repsMin: 10, repsMax: 15, restSec: 60, unit: 'reps' }
  },
  {
    id: 'incline-pushups',
    name: 'Flexiones inclinadas',
    primary: 'chest',
    secondary: ['triceps', 'shoulders', 'core'],
    equipment: 'bodyweight',
    loadType: 'bodyweight',
    art: 'incline-pushup',
    level: 'Principiante',
    summary:
      'Flexiones con las manos elevadas en una superficie firme. Reducen la carga y son la regresión ideal para construir fuerza antes de hacerlas en el suelo.',
    steps: [
      'Apoya las manos, algo más separadas que los hombros, en una mesa o encimera firme que no se mueva.',
      'Camina con los pies hacia atrás hasta formar una línea recta desde la cabeza hasta los talones.',
      'Aprieta abdomen y glúteos.',
      'Baja el pecho hacia la superficie manteniendo los codos a unos 45 grados del torso.',
      'Empuja para volver arriba sin perder la alineación.'
    ],
    tips: [
      'Cuanto más alta sea la superficie, más fácil será el ejercicio.',
      'Asegúrate de que la superficie es estable y no resbala.',
      'Cuando puedas hacer 3×12 con inclinación baja, prueba las flexiones en el suelo.'
    ],
    mistakes: [
      'Dejar caer la cadera.',
      'Apoyar la superficie en una silla con ruedas o inestable.',
      'Bajar solo la cabeza.'
    ],
    target: { sets: 3, repsMin: 8, repsMax: 12, restSec: 60, unit: 'reps' }
  },
  {
    id: 'glute-bridge',
    name: 'Puente de glúteo',
    primary: 'glutes',
    secondary: ['hamstrings', 'core'],
    equipment: 'bodyweight',
    loadType: 'bodyweight',
    art: 'glute-bridge',
    level: 'Principiante',
    summary:
      'Ejercicio de extensión de cadera en el suelo que activa glúteos e isquiotibiales sin cargar la espalda. Ideal como base o calentamiento.',
    steps: [
      'Túmbate boca arriba con las rodillas flexionadas y los pies apoyados a la anchura de la cadera.',
      'Acerca los talones a los glúteos y mantén los brazos a los costados.',
      'Aprieta glúteos y eleva la cadera hasta formar una línea recta entre hombros, cadera y rodillas.',
      'Mantén un segundo arriba sin arquear la espalda.',
      'Baja despacio hasta apoyar la cadera y repite.'
    ],
    tips: [
      'Empuja con los talones y piensa en apretar los glúteos, no en subir más la cadera.',
      'Si notas la espalda baja, reduce la altura y mete la pelvis ligeramente.',
      'Para aumentar la dificultad, prueba la versión a una pierna.'
    ],
    mistakes: [
      'Arquear la zona lumbar para subir más.',
      'Apoyar el peso en la punta de los pies.',
      'Hacer el movimiento con impulso.'
    ],
    target: { sets: 3, repsMin: 12, repsMax: 15, restSec: 60, unit: 'reps' }
  },
  {
    id: 'bird-dog',
    name: 'Bird dog',
    primary: 'core',
    secondary: ['back', 'glutes', 'shoulders'],
    equipment: 'bodyweight',
    loadType: 'bodyweight',
    art: 'bird-dog',
    level: 'Principiante',
    summary:
      'Ejercicio de estabilidad en cuadrupedia que coordina abdomen, espalda y glúteos. Muy útil para aprender a mantener la columna neutra.',
    steps: [
      'Colócate en cuadrupedia con las manos bajo los hombros y las rodillas bajo la cadera.',
      'Aprieta el abdomen y mantén la espalda recta, como una mesa.',
      'Extiende a la vez un brazo hacia delante y la pierna contraria hacia atrás, sin mover la cadera.',
      'Mantén un segundo arriba y vuelve al centro con control.',
      'Repite con el lado opuesto; cada lado completo cuenta como una repetición.'
    ],
    tips: [
      'Imagina que llevas un vaso de agua sobre la espalda: no debe derramarse.',
      'Eleva el brazo y la pierna solo hasta la altura del tronco.',
      'Hazlo lento; la calidad del control es el objetivo.'
    ],
    mistakes: [
      'Arquear la espalda o girar la cadera.',
      'Levantar demasiado el brazo y la pierna.',
      'Perder la posición neutra del cuello.'
    ],
    target: { sets: 3, repsMin: 8, repsMax: 12, restSec: 45, unit: 'reps' }
  }
]

export const EXERCISE_MAP = Object.fromEntries(EXERCISES.map((exercise) => [exercise.id, exercise]))

export function getExercise(id) {
  return EXERCISE_MAP[id] || null
}
