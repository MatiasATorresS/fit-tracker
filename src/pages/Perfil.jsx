import { useState } from 'react'
import { CalendarDays, Plus, Save, Scale, Trash2 } from 'lucide-react'
import { ProgressLineChart } from '../components/Charts.jsx'
import { useApp } from '../context/AppContext.jsx'
import { formatDateLong, formatShortDate, formatWeight } from '../lib/dates.js'
import { GOAL_OPTIONS, LEVEL_OPTIONS, PLACE_OPTIONS, SEX_OPTIONS, getWeightDelta, getWeightSeries, optionLabel } from '../lib/profile.js'

function profileToForm(profile) {
  return {
    age: String(profile.age),
    sex: profile.sex,
    heightCm: String(profile.heightCm),
    goal: profile.goal,
    initialWeightKg: String(profile.initialWeightKg).replace('.', ',')
  }
}

function parseFormNumber(value) {
  const text = String(value).trim().replace(',', '.')
  return text === '' ? NaN : Number(text)
}

function signedWeight(value) {
  if (value === 0) return '0 kg'
  return `${value > 0 ? '+' : ''}${formatWeight(value)} kg`
}

export default function Perfil() {
  const { profile, weightLog, updateProfile, addWeightEntry, deleteWeightEntry, restoreWeightEntry, notify } = useApp()
  const [form, setForm] = useState(() => profileToForm(profile))
  const [formError, setFormError] = useState('')
  const [weightInput, setWeightInput] = useState('')
  const [weightError, setWeightError] = useState('')

  const delta = getWeightDelta(profile)
  const weightSeries = getWeightSeries(profile, weightLog)
  const latestEntries = [...weightLog].reverse()

  function saveProfile(event) {
    event.preventDefault()
    const age = parseFormNumber(form.age)
    const heightCm = parseFormNumber(form.heightCm)
    const initialWeightKg = parseFormNumber(form.initialWeightKg)
    if (!Number.isInteger(age) || age < 10 || age > 100) {
      setFormError('Edad: introduce un número entero entre 10 y 100 años.')
      return
    }
    if (!Number.isFinite(heightCm) || heightCm < 100 || heightCm > 250) {
      setFormError('Estatura: introduce un número entre 100 y 250 cm.')
      return
    }
    if (!Number.isFinite(initialWeightKg) || initialWeightKg < 25 || initialWeightKg > 300) {
      setFormError('Peso inicial: introduce un número entre 25 y 300 kg.')
      return
    }
    setFormError('')
    const next = { ...form, age, heightCm: Math.round(heightCm), initialWeightKg: Math.round(initialWeightKg * 10) / 10 }
    updateProfile({ age: next.age, sex: next.sex, heightCm: next.heightCm, goal: next.goal, initialWeightKg: next.initialWeightKg })
    setForm(profileToForm({ ...profile, ...next }))
    notify('Perfil actualizado.', 'success')
  }

  function saveWeight(event) {
    event.preventDefault()
    const value = parseFormNumber(weightInput)
    if (!Number.isFinite(value) || value < 25 || value > 300) {
      setWeightError('Introduce tu peso en kilogramos (entre 25 y 300).')
      return
    }
    setWeightError('')
    if (addWeightEntry(value)) {
      setWeightInput('')
      notify(`Peso registrado: ${formatWeight(Math.round(value * 10) / 10)} kg.`, 'success')
    } else {
      setWeightError('No se pudo guardar el peso. Inténtalo de nuevo.')
    }
  }

  return (
    <div className="page page--profile">
      <div className="page-heading">
        <p className="eyebrow">Tu perfil</p>
        <h1>Perfil de entrenamiento</h1>
        <p className="page-heading__sub">
          Tus datos orientan el plan; las cargas siempre se ajustan según tus repeticiones, tu técnica y tu esfuerzo real, no solo por tu peso corporal.
        </p>
      </div>

      <section className="panel-card" aria-labelledby="resumen-perfil-title">
        <div className="panel-card__head panel-card__head--start">
          <div>
            <p className="eyebrow">De un vistazo</p>
            <h2 id="resumen-perfil-title">Resumen</h2>
          </div>
        </div>
        <dl className="profile-grid">
          <div>
            <dt>Peso actual</dt>
            <dd>
              {formatWeight(profile.weightKg)} <small>kg</small>
            </dd>
          </div>
          <div>
            <dt>Edad</dt>
            <dd>
              {profile.age} <small>años</small>
            </dd>
          </div>
          <div>
            <dt>Estatura</dt>
            <dd>
              {profile.heightCm} <small>cm</small>
            </dd>
          </div>
          <div>
            <dt>Sexo</dt>
            <dd>{optionLabel(SEX_OPTIONS, profile.sex)}</dd>
          </div>
          <div className="profile-grid__wide">
            <dt>Objetivo principal</dt>
            <dd>{optionLabel(GOAL_OPTIONS, profile.goal)}</dd>
          </div>
          <div className="profile-grid__wide">
            <dt>Nivel</dt>
            <dd>{optionLabel(LEVEL_OPTIONS, profile.level)}</dd>
          </div>
          <div>
            <dt>Lugar</dt>
            <dd>{optionLabel(PLACE_OPTIONS, profile.place)}</dd>
          </div>
          <div>
            <dt>Frecuencia</dt>
            <dd>
              {profile.frequency} <small>días/semana</small>
            </dd>
          </div>
        </dl>
        <p className="panel-card__note">Plan actual: Full Body los lunes, miércoles y viernes, con días de descanso entre sesiones. El cuarto día se valorará más adelante según tu recuperación.</p>
      </section>

      <section className="panel-card" aria-labelledby="peso-title">
        <div className="panel-card__head panel-card__head--start">
          <div>
            <p className="eyebrow">Seguimiento</p>
            <h2 id="peso-title">Peso corporal</h2>
          </div>
          <span className="panel-card__icon">
            <Scale size={20} aria-hidden="true" />
          </span>
        </div>
        <div className="weight-summary">
          <div>
            <span className="weight-summary__label">Peso actual</span>
            <strong className="weight-summary__value">
              {formatWeight(profile.weightKg)} <small>kg</small>
            </strong>
          </div>
          <div className="weight-summary__side">
            <span className={`delta ${delta > 0 ? 'delta--up' : delta < 0 ? 'delta--down' : 'delta--neutral'}`}>{signedWeight(delta)}</span>
            <span>desde el peso inicial ({formatWeight(profile.initialWeightKg)} kg)</span>
          </div>
        </div>

        {weightLog.length > 0 ? (
          <div className="chart-card">
            <div className="chart-card__head">
              <div>
                <p className="eyebrow">Evolución</p>
                <h3>Peso registrado</h3>
              </div>
            </div>
            <ProgressLineChart points={weightSeries} unit="kg" />
          </div>
        ) : (
          <p className="panel-card__text">
            Aún no has registrado mediciones. Añade tu peso cuando quieras y aquí verás tu evolución junto al peso inicial.
          </p>
        )}

        <form className="weight-form" onSubmit={saveWeight} noValidate>
          <label className="field" htmlFor="weight-input">
            <span className="field__label">Nuevo registro de hoy</span>
            <div className="field__input-wrap">
              <input
                id="weight-input"
                type="text"
                inputMode="decimal"
                placeholder={formatWeight(profile.weightKg)}
                value={weightInput}
                onChange={(event) => {
                  const next = event.target.value
                  if (/^[0-9.,]*$/.test(next)) setWeightInput(next)
                }}
                aria-describedby="weight-hint"
              />
              <span className="field__suffix">kg</span>
            </div>
            <span className="field__hint" id="weight-hint">
              Pésate una vez por semana, a la misma hora y en ayunas, para ver una tendencia real. Si registras dos veces el mismo día, se reemplaza el valor.
            </span>
          </label>
          <button type="submit" className="btn btn--primary">
            <Plus size={17} aria-hidden="true" />
            Registrar peso
          </button>
        </form>
        {weightError && (
          <p className="form-error" role="alert">
            {weightError}
          </p>
        )}

        {latestEntries.length > 0 && (
          <div className="weight-list">
            <h3 className="section-label">Registros</h3>
            <ul>
              {latestEntries.map((entry) => (
                <li key={entry.id} className="weight-row">
                  <div>
                    <strong>{formatWeight(entry.kg)} kg</strong>
                    <span>{formatDateLong(entry.date)}</span>
                  </div>
                  <button
                    type="button"
                    className="icon-button icon-button--sm"
                    aria-label={`Eliminar registro de ${formatWeight(entry.kg)} kg del ${formatShortDate(entry.date)}`}
                    onClick={() => {
                      deleteWeightEntry(entry.id)
                      notify('Registro de peso eliminado.', 'default', {
                        label: 'Deshacer',
                        onClick: () => {
                          restoreWeightEntry(entry)
                          notify('Registro de peso restaurado.', 'success')
                        }
                      })
                    }}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="panel-card" aria-labelledby="datos-perfil-title">
        <div className="panel-card__head panel-card__head--start">
          <div>
            <p className="eyebrow">Datos personales</p>
            <h2 id="datos-perfil-title">Editar perfil</h2>
          </div>
        </div>
        <form className="limits-form" onSubmit={saveProfile} noValidate>
          <div className="profile-form-grid">
            <label className="field">
              <span className="field__label">Edad</span>
              <div className="field__input-wrap">
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.age}
                  onChange={(event) => {
                    const next = event.target.value
                    if (/^[0-9]*$/.test(next)) setForm((prev) => ({ ...prev, age: next }))
                  }}
                />
                <span className="field__suffix">años</span>
              </div>
            </label>
            <label className="field">
              <span className="field__label">Sexo</span>
              <div className="field__input-wrap">
                <select value={form.sex} onChange={(event) => setForm((prev) => ({ ...prev, sex: event.target.value }))}>
                  {SEX_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </label>
            <label className="field">
              <span className="field__label">Estatura</span>
              <div className="field__input-wrap">
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.heightCm}
                  onChange={(event) => {
                    const next = event.target.value
                    if (/^[0-9]*$/.test(next)) setForm((prev) => ({ ...prev, heightCm: next }))
                  }}
                />
                <span className="field__suffix">cm</span>
              </div>
            </label>
            <label className="field">
              <span className="field__label">Peso inicial</span>
              <div className="field__input-wrap">
                <input
                  type="text"
                  inputMode="decimal"
                  value={form.initialWeightKg}
                  onChange={(event) => {
                    const next = event.target.value
                    if (/^[0-9.,]*$/.test(next)) setForm((prev) => ({ ...prev, initialWeightKg: next }))
                  }}
                  aria-describedby="initial-weight-hint"
                />
                <span className="field__suffix">kg</span>
              </div>
            </label>
          </div>
          <span className="field__hint" id="initial-weight-hint">
            Es el punto de partida para medir tu evolución. Para actualizar tu peso actual, usa «Registrar peso».
          </span>
          <label className="field">
            <span className="field__label">Objetivo principal</span>
            <div className="field__input-wrap">
              <select value={form.goal} onChange={(event) => setForm((prev) => ({ ...prev, goal: event.target.value }))}>
                {GOAL_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </label>
          <div className="profile-frequency">
            <span className="field__label">Frecuencia semanal</span>
            <p>
              <CalendarDays size={16} aria-hidden="true" />
              {profile.frequency} sesiones por semana · Full Body en días no consecutivos
            </p>
          </div>
          {formError && (
            <p className="form-error" role="alert">
              {formError}
            </p>
          )}
          <div className="settings-actions">
            <button type="submit" className="btn btn--primary">
              <Save size={17} aria-hidden="true" />
              Guardar perfil
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
