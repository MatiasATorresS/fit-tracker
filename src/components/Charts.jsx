import { useId } from 'react'
import { formatNumber, formatWeight } from '../lib/dates.js'

function compactNumber(value) {
  const n = Math.round(Number(value) || 0)
  if (n >= 10000) return `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1).replace('.', ',')} k`
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace('.', ',')} k`
  return formatNumber(n)
}

/** Barras por semana: sesiones (con meta semanal) o volumen (kg). */
export function WeeklyBarChart({ data, metric = 'sessions', goal: weeklyGoal = 3 }) {
  const isSessions = metric === 'sessions'
  const values = data.map((item) => (isSessions ? item.sessions : item.volume))
  const goal = isSessions ? weeklyGoal : 0
  const maxValue = Math.max(goal || 1, ...values, 1)
  const width = 340
  const height = 172
  const left = 12
  const right = 8
  const top = 30
  const bottom = 34
  const plotHeight = height - top - bottom
  const baseline = top + plotHeight
  const plotWidth = width - left - right
  const slot = plotWidth / Math.max(1, data.length)
  const barWidth = Math.min(30, slot * 0.48)
  const lastIndex = data.length - 1

  return (
    <svg
      className="chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={
        isSessions
          ? `Sesiones por semana: ${data.map((item) => `${item.label}: ${item.sessions}`).join(', ')}`
          : `Volumen por semana: ${data.map((item) => `${item.label}: ${item.volume} kilos`).join(', ')}`
      }
    >
      <line x1={left} y1={baseline} x2={width - right} y2={baseline} className="chart__axis" />
      {isSessions && (
        <g>
          <line
            x1={left}
            y1={baseline - (goal / maxValue) * plotHeight}
            x2={width - right}
            y2={baseline - (goal / maxValue) * plotHeight}
            className="chart__goal"
          />
          <text x={width - right} y={baseline - (goal / maxValue) * plotHeight - 6} textAnchor="end" className="chart__goal-label">
            Meta: {weeklyGoal} {weeklyGoal === 1 ? 'sesión' : 'sesiones'}
          </text>
        </g>
      )}
      {data.map((item, index) => {
        const value = values[index]
        const barHeight = value > 0 ? Math.max(6, (value / maxValue) * plotHeight) : 2.5
        const x = left + slot * index + (slot - barWidth) / 2
        const y = baseline - barHeight
        return (
          <g key={`${item.label}-${index}`}>
            <rect
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              rx={Math.min(7, barWidth / 2)}
              className={`chart__bar ${index === lastIndex ? 'is-current' : ''} ${value === 0 ? 'is-empty' : ''}`}
            />
            {value > 0 && (
              <text x={x + barWidth / 2} y={y - 8} textAnchor="middle" className="chart__value">
                {isSessions ? value : compactNumber(value)}
              </text>
            )}
            <text x={x + barWidth / 2} y={height - 12} textAnchor="middle" className="chart__label">
              {item.label}
            </text>
          </g>
        )
      })}
      {!isSessions && values.some((value) => value > 0) && (
        <text x={left} y={14} className="chart__unit">
          Volumen en kg
        </text>
      )}
    </svg>
  )
}

/** Línea de evolución de un ejercicio (mejor serie por sesión). */
export function ProgressLineChart({ points, unit = 'kg' }) {
  const gradientId = useId().replace(/:/g, '')
  if (!points.length) return null
  const width = 340
  const height = 176
  const padLeft = 38
  const padRight = 18
  const padTop = 26
  const padBottom = 32
  const plotWidth = width - padLeft - padRight
  const plotHeight = height - padTop - padBottom
  const baseline = padTop + plotHeight
  const values = points.map((point) => Number(point.value) || 0)
  const rawMin = Math.min(...values)
  const rawMax = Math.max(...values)
  const span = rawMax - rawMin
  const pad = span === 0 ? Math.max(1, rawMax * 0.15) : span * 0.18
  const yMin = Math.max(0, rawMin - pad)
  const yMax = rawMax + pad
  const range = Math.max(0.01, yMax - yMin)
  const xAt = (index) => (points.length === 1 ? padLeft + plotWidth / 2 : padLeft + (index / (points.length - 1)) * plotWidth)
  const yAt = (value) => padTop + plotHeight - ((value - yMin) / range) * plotHeight
  const coords = points.map((point, index) => ({ x: xAt(index), y: yAt(values[index]), value: values[index] }))
  const linePath = coords.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ')
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baseline} L ${coords[0].x.toFixed(1)} ${baseline} Z`
  const tickValues = [yMin, (yMin + yMax) / 2, yMax]
  const formatTick = (value) => (unit === 'kg' ? formatWeight(value) : String(Math.round(value)))
  const formatPoint = (value) => (unit === 'kg' ? `${formatWeight(value)} kg` : unit === 'seg' ? `${Math.round(value)} s` : `${Math.round(value)} reps`)
  const labelIndexes = [...new Set([0, Math.floor((points.length - 1) / 2), points.length - 1])]

  return (
    <svg
      className="chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Evolución: ${points.map((point) => `${point.label}: ${formatPoint(point.value)}`).join(', ')}`}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d7ff3f" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#d7ff3f" stopOpacity="0" />
        </linearGradient>
      </defs>
      {tickValues.map((tick, index) => {
        const y = yAt(tick)
        return (
          <g key={index}>
            <line x1={padLeft} x2={width - padRight} y1={y} y2={y} className="chart__grid" />
            <text x={padLeft - 7} y={y + 3.5} textAnchor="end" className="chart__tick">
              {formatTick(tick)}
            </text>
          </g>
        )
      })}
      {points.length > 1 && <path d={areaPath} fill={`url(#${gradientId})`} />}
      {points.length > 1 && <path d={linePath} className="chart__line" />}
      {coords.map((point, index) => (
        <g key={index}>
          <circle cx={point.x} cy={point.y} r={index === coords.length - 1 ? 4.4 : 3.3} className="chart__dot" />
          {(points.length <= 6 || index === coords.length - 1 || index === 0) && (
            <text x={point.x} y={Math.max(12, point.y - 10)} textAnchor={index === 0 && points.length > 1 ? 'start' : index === coords.length - 1 ? 'end' : 'middle'} className="chart__point-value">
              {formatTick(point.value)}
            </text>
          )}
        </g>
      ))}
      {labelIndexes.map((index) => (
        <text
          key={index}
          x={coords[index].x}
          y={height - 9}
          textAnchor={points.length === 1 ? 'middle' : index === 0 ? 'start' : index === points.length - 1 ? 'end' : 'middle'}
          className="chart__label"
        >
          {points[index].label}
        </text>
      ))}
    </svg>
  )
}
