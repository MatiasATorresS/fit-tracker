import { formatWeight } from './dates.js'

export function repsUnit(exercise) {
  return exercise.target.unit === 'seg' ? 's' : 'reps'
}

export function formatSetValue(exercise, set) {
  const reps = `${set.reps}${exercise.target.unit === 'seg' ? ' s' : ''}`
  if (exercise.loadType === 'bodyweight' || !Number(set.weight)) return reps
  return `${formatWeight(set.weight)} kg × ${reps}`
}

/** Agrupa series con el mismo peso: "4 kg × 12, 11, 10" o "12, 11, 10 reps". */
export function formatSetsGrouped(exercise, sets) {
  if (!sets?.length) return '—'
  const groups = []
  for (const set of sets) {
    const last = groups[groups.length - 1]
    if (last && last.weight === set.weight) last.reps.push(set.reps)
    else groups.push({ weight: set.weight, reps: [set.reps] })
  }
  return groups
    .map((group) => {
      const reps = group.reps.join(', ')
      if (exercise.loadType === 'bodyweight' || !Number(group.weight)) {
        return exercise.target.unit === 'seg' ? `${reps} s` : reps
      }
      return `${formatWeight(group.weight)} kg × ${reps}`
    })
    .join(' · ')
}

export function formatRest(seconds) {
  if (seconds < 60) return `${seconds} s`
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return rest ? `${minutes} min ${rest} s` : `${minutes} min`
}

export function formatTarget(exercise) {
  const unit = exercise.target.unit === 'seg' ? 's' : 'reps'
  return `${exercise.target.sets} × ${exercise.target.repsMin}–${exercise.target.repsMax} ${unit}`
}
