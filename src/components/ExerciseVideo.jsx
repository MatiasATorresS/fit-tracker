import { useState } from 'react'
import { Play } from 'lucide-react'
import { getExerciseImage } from '../data/media.js'

/**
 * Vídeo demostrativo de YouTube con carga bajo demanda: hasta que no se pulsa
 * reproducir solo se muestra la imagen local como portada, sin contactar con
 * YouTube. Así la ficha sigue funcionando sin conexión.
 */
export default function ExerciseVideo({ exercise, poster = null, showNote = true }) {
  const [playing, setPlaying] = useState(false)
  const { youtubeId, title, channel } = exercise.video
  const imagePoster = getExerciseImage(exercise.id)

  return (
    <div className="exercise-video">
      <div className="exercise-video__frame">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&playsinline=1`}
            title={`${exercise.name}: ${title} (${channel})`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            className="exercise-video__facade"
            onClick={() => setPlaying(true)}
            aria-label={`Reproducir vídeo: ${title} (${channel})`}
          >
            {poster || (imagePoster && <img src={imagePoster} alt="" loading="lazy" decoding="async" />)}
            <span className="exercise-video__play" aria-hidden="true">
              <Play size={26} fill="currentColor" />
            </span>
          </button>
        )}
      </div>
      <p className="exercise-video__caption">
        <strong>{title}</strong>
        <span>{channel} · YouTube</span>
      </p>
      {showNote && (
        <p className="exercise-video__note">
          El vídeo se carga desde YouTube solo al pulsar reproducir y necesita conexión a internet.
        </p>
      )}
    </div>
  )
}
