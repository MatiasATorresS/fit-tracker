import { useEffect, useRef, useState } from 'react'
import { Check, Minus, Plus } from 'lucide-react'
import { formatClock } from '../lib/dates.js'
import { playRestDoneChime, vibrate } from '../lib/feedback.js'

const RADIUS = 21
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function RestTimer({ rest, preferences, onAdjust, onSkip }) {
  const [now, setNow] = useState(() => Date.now())
  const notifiedRef = useRef(false)

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 200)
    return () => window.clearInterval(id)
  }, [])

  const totalMs = Math.max(1, rest.durationSec * 1000)
  const remainingMs = rest.endsAt != null ? Math.max(0, rest.endsAt - now) : 0
  const remainingSec = Math.ceil(remainingMs / 1000)
  const done = rest.endsAt != null && remainingMs <= 0
  const progress = Math.min(1, Math.max(0, remainingMs / totalMs))

  useEffect(() => {
    if (!done || notifiedRef.current) return
    notifiedRef.current = true
    if (preferences.sound) playRestDoneChime()
    if (preferences.vibration) vibrate([180, 90, 180])
  }, [done, preferences.sound, preferences.vibration])

  return (
    <div className={`rest-timer ${done ? 'is-done' : ''}`} role="region" aria-label="Temporizador de descanso">
      <div className="rest-timer__ring" aria-hidden="true">
        <svg viewBox="0 0 52 52">
          <circle cx="26" cy="26" r={RADIUS} className="rest-timer__track" />
          <circle
            cx="26"
            cy="26"
            r={RADIUS}
            className="rest-timer__progress"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
          />
        </svg>
        {done && <Check size={20} strokeWidth={3} />}
      </div>
      <div className="rest-timer__info">
        <span className="rest-timer__label">{done ? 'Descanso terminado' : 'Descanso'}</span>
        <strong className="rest-timer__time">{done ? '¡Vamos!' : formatClock(remainingSec)}</strong>
      </div>
      <span className="visually-hidden" role="status">
        {done ? 'Descanso terminado' : ''}
      </span>
      {done ? (
        <button type="button" className="btn btn--primary btn--sm rest-timer__continue" onClick={onSkip}>
          Continuar
        </button>
      ) : (
        <div className="rest-timer__actions">
          <button type="button" className="rest-chip" onClick={() => onAdjust(-15)} aria-label="Quitar 15 segundos de descanso">
            <Minus size={13} strokeWidth={2.8} />15 s
          </button>
          <button type="button" className="rest-chip" onClick={() => onAdjust(15)} aria-label="Añadir 15 segundos de descanso">
            <Plus size={13} strokeWidth={2.8} />15 s
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onSkip}>
            Saltar
          </button>
        </div>
      )}
    </div>
  )
}
