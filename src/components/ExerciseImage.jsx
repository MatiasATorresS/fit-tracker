import { useState } from 'react'
import ExerciseArt from './ExerciseArt.jsx'
import { getExerciseImage } from '../data/media.js'

/**
 * Imagen IA del ejercicio con la ilustración SVG como respaldo si el ejercicio
 * todavía no tiene imagen o si el archivo no se puede cargar.
 */
export default function ExerciseImage({ exercise, className = '' }) {
  const src = getExerciseImage(exercise.id)
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return <ExerciseArt art={exercise.art} name={exercise.name} className={className} />
  }

  return (
    <img
      className={`exercise-photo ${className}`.trim()}
      src={src}
      alt={`${exercise.name}: postura de ejecución`}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  )
}
