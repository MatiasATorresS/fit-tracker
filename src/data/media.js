import gobletSquat from '../assets/exercises/goblet-squat.webp'
import dbFloorPress from '../assets/exercises/db-floor-press.webp'
import dbOneArmRow from '../assets/exercises/db-one-arm-row.webp'
import dbRdl from '../assets/exercises/db-rdl.webp'
import reverseLunge from '../assets/exercises/reverse-lunge.webp'
import dbOhp from '../assets/exercises/db-ohp.webp'
import dbAltCurl from '../assets/exercises/db-alt-curl.webp'
import calfRaise from '../assets/exercises/calf-raise.webp'
import deadBug from '../assets/exercises/dead-bug.webp'

/**
 * Imágenes demostrativas generadas con IA para los ejercicios de la rutina
 * Full Body. Se empaquetan con la app para que funcionen sin conexión.
 */
export const EXERCISE_IMAGES = {
  'goblet-squat': gobletSquat,
  'db-floor-press': dbFloorPress,
  'db-one-arm-row': dbOneArmRow,
  'db-rdl': dbRdl,
  'reverse-lunge': reverseLunge,
  'db-ohp': dbOhp,
  'db-alt-curl': dbAltCurl,
  'calf-raise': calfRaise,
  'dead-bug': deadBug
}

export function getExerciseImage(exerciseId) {
  return EXERCISE_IMAGES[exerciseId] || null
}
