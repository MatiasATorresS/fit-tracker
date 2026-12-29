import { describe, expect, it } from 'vitest'
import { EXERCISES, getExercise } from '../data/exercises.js'
import { EXERCISE_IMAGES, getExerciseImage } from '../data/media.js'
import { getRoutine, MAIN_ROUTINE_ID } from '../data/routines.js'

describe('media de los ejercicios', () => {
  const mainRoutine = getRoutine(MAIN_ROUTINE_ID)

  it('cada ejercicio de la rutina principal tiene imagen y vídeo', () => {
    for (const id of mainRoutine.exerciseIds) {
      expect(getExerciseImage(id), `${id} sin imagen`).toBeTruthy()
      expect(getExercise(id).video, `${id} sin vídeo`).toBeTruthy()
    }
  })

  it('los vídeos tienen un id de YouTube válido, título y canal', () => {
    for (const exercise of EXERCISES) {
      if (!exercise.video) continue
      expect(exercise.video.youtubeId).toMatch(/^[A-Za-z0-9_-]{11}$/)
      expect(exercise.video.title.trim().length).toBeGreaterThan(0)
      expect(exercise.video.channel.trim().length).toBeGreaterThan(0)
    }
  })

  it('todas las imágenes corresponden a un ejercicio existente', () => {
    const ids = new Set(EXERCISES.map((exercise) => exercise.id))
    for (const id of Object.keys(EXERCISE_IMAGES)) {
      expect(ids.has(id), id).toBe(true)
    }
  })

  it('devuelve null si el ejercicio no tiene imagen', () => {
    expect(getExerciseImage('ejercicio-inexistente')).toBeNull()
  })
})
