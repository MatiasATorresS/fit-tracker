import { useEffect, useRef, useState } from 'react'
import { Minus, Plus } from 'lucide-react'

function formatValue(value, decimals) {
  const number = Number(value) || 0
  if (decimals <= 0) return String(Math.round(number))
  return number
    .toFixed(decimals)
    .replace('.', ',')
    .replace(/,?0+$/, '')
}

function parseValue(text) {
  const normalized = String(text).trim().replace(',', '.').replace(/[^\d.]/g, '')
  if (!normalized) return NaN
  return Number(normalized)
}

/**
 * Campo numérico grande y táctil: input centrado con botones − / +.
 * Mantiene un texto local para permitir borrar y escribir sin saltos.
 */
export default function NumberField({
  value,
  onChange,
  step = 1,
  min = 0,
  max = 999,
  decimals = 0,
  label,
  unit,
  disabled = false
}) {
  const [text, setText] = useState(() => formatValue(value, decimals))
  const focusedRef = useRef(false)

  useEffect(() => {
    if (!focusedRef.current) setText(formatValue(value, decimals))
  }, [value, decimals])

  function clamp(number) {
    const factor = 10 ** decimals
    const rounded = Math.round(number * factor) / factor
    return Math.min(max, Math.max(min, rounded))
  }

  function commit(raw = text) {
    const parsed = parseValue(raw)
    if (!Number.isFinite(parsed)) {
      setText(formatValue(value, decimals))
      return
    }
    const next = clamp(parsed)
    setText(formatValue(next, decimals))
    if (next !== value) onChange(next)
  }

  function nudge(delta) {
    const next = clamp((Number(value) || 0) + delta)
    setText(formatValue(next, decimals))
    onChange(next)
  }

  return (
    <div className={`number-field ${disabled ? 'is-disabled' : ''}`}>
      <button
        type="button"
        className="number-field__btn"
        onClick={() => nudge(-step)}
        disabled={disabled || (Number(value) || 0) <= min}
        aria-label={`Reducir ${label}`}
      >
        <Minus size={15} strokeWidth={2.6} />
      </button>
      <div className="number-field__input-wrap">
        <input
          type="text"
          inputMode={decimals > 0 ? 'decimal' : 'numeric'}
          value={text}
          disabled={disabled}
          aria-label={label}
          onFocus={(event) => {
            focusedRef.current = true
            event.target.select()
          }}
          onBlur={() => {
            focusedRef.current = false
            commit()
          }}
          onChange={(event) => {
            const next = event.target.value
            if (/^[0-9.,]*$/.test(next)) setText(next)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.currentTarget.blur()
            }
          }}
        />
        {unit && <span className="number-field__unit">{unit}</span>}
      </div>
      <button
        type="button"
        className="number-field__btn"
        onClick={() => nudge(step)}
        disabled={disabled || (Number(value) || 0) >= max}
        aria-label={`Aumentar ${label}`}
      >
        <Plus size={15} strokeWidth={2.6} />
      </button>
    </div>
  )
}
