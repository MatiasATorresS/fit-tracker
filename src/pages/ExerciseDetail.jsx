import { Link, useParams } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ExerciseGuide from '../components/ExerciseGuide.jsx'
import { getExercise } from '../data/exercises.js'

export default function ExerciseDetail() {
  const { exerciseId } = useParams()
  const exercise = getExercise(exerciseId)

  if (!exercise) {
    return (
      <div className="page">
        <div className="empty-state">
          <h1>Ejercicio no encontrado</h1>
          <p>El ejercicio que buscas no está en la biblioteca.</p>
          <Link to="/biblioteca" className="btn btn--primary">
            Volver a la biblioteca
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page page--guide">
      <Link to="/biblioteca" className="back-link">
        <ChevronLeft size={18} aria-hidden="true" />
        Biblioteca
      </Link>
      <ExerciseGuide exercise={exercise} />
    </div>
  )
}
