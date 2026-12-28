import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { getExercise } from '../data/exercises.js'
import { getRoutine } from '../data/routines.js'
import { createActiveSession, makeId } from '../lib/progression.js'
import { createDefaultData, loadData, saveData, STORAGE_KEY } from '../lib/storage.js'

const AppContext = createContext(null)

const MAX_SETS_PER_EXERCISE = 6

function roundWeight(value) {
  return Math.round((Number(value) || 0) * 100) / 100
}

export function AppProvider({ children }) {
  const [data, setData] = useState(() => loadData(window.localStorage))
  const [toast, setToast] = useState(null)
  const [storageError, setStorageError] = useState(false)
  const toastTimer = useRef(null)

  useEffect(() => {
    const ok = saveData(data, window.localStorage)
    setStorageError(!ok)
  }, [data])

  useEffect(() => {
    function handleStorage(event) {
      if (event.key === STORAGE_KEY) setData(loadData(window.localStorage))
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const notify = useCallback((message, tone = 'default') => {
    clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), message, tone })
    toastTimer.current = setTimeout(() => setToast(null), 3200)
  }, [])

  const dismissToast = useCallback(() => {
    clearTimeout(toastTimer.current)
    setToast(null)
  }, [])

  const startSession = useCallback(
    (routineId) => {
      if (data.activeSession) return null
      const routine = getRoutine(routineId)
      if (!routine) return null
      const activeSession = createActiveSession(routine, data.sessions, data.limits)
      setData((prev) => ({ ...prev, activeSession }))
      return activeSession.id
    },
    [data.activeSession, data.limits, data.sessions]
  )

  const updateSet = useCallback((exerciseIndex, setIndex, patch) => {
    setData((prev) => {
      const active = prev.activeSession
      if (!active) return prev
      const exercises = active.exercises.map((entry, ei) => {
        if (ei !== exerciseIndex) return entry
        return {
          ...entry,
          sets: entry.sets.map((set, si) => {
            if (si !== setIndex || set.done) return set
            const next = { ...set, ...patch }
            next.weight = Math.max(0, roundWeight(next.weight))
            next.reps = Math.max(0, Math.round(Number(next.reps) || 0))
            return next
          })
        }
      })
      return { ...prev, activeSession: { ...active, exercises } }
    })
  }, [])

  const toggleSet = useCallback((exerciseIndex, setIndex) => {
    setData((prev) => {
      const active = prev.activeSession
      if (!active) return prev
      const entry = active.exercises[exerciseIndex]
      const set = entry?.sets[setIndex]
      if (!entry || !set) return prev
      const markingDone = !set.done
      if (markingDone && !(Number(set.reps) > 0)) return prev

      const exercises = active.exercises.map((ex, ei) =>
        ei !== exerciseIndex ? ex : { ...ex, sets: ex.sets.map((s, si) => (si === setIndex ? { ...s, done: markingDone } : s)) }
      )

      let rest = active.rest
      if (!markingDone) {
        rest = null
      } else {
        const allDone = exercises.every((ex) => ex.sets.every((s) => s.done))
        if (allDone) {
          rest = null
        } else {
          const restSec = getExercise(entry.exerciseId)?.target.restSec || 60
          rest = { durationSec: restSec, endsAt: Date.now() + restSec * 1000, remainingMs: null }
        }
      }
      return { ...prev, activeSession: { ...active, exercises, rest } }
    })
  }, [])

  const addSet = useCallback((exerciseIndex) => {
    setData((prev) => {
      const active = prev.activeSession
      if (!active) return prev
      const entry = active.exercises[exerciseIndex]
      const exercise = entry ? getExercise(entry.exerciseId) : null
      if (!entry || !exercise || entry.sets.length >= MAX_SETS_PER_EXERCISE) return prev
      const last = entry.sets[entry.sets.length - 1]
      const sets = [...entry.sets, { weight: last?.weight || 0, reps: exercise.target.repsMin, done: false }]
      return {
        ...prev,
        activeSession: {
          ...active,
          exercises: active.exercises.map((ex, ei) => (ei === exerciseIndex ? { ...ex, sets } : ex))
        }
      }
    })
  }, [])

  const removeLastSet = useCallback((exerciseIndex) => {
    setData((prev) => {
      const active = prev.activeSession
      if (!active) return prev
      const entry = active.exercises[exerciseIndex]
      if (!entry || entry.sets.length <= 1 || entry.sets[entry.sets.length - 1].done) return prev
      return {
        ...prev,
        activeSession: {
          ...active,
          exercises: active.exercises.map((ex, ei) =>
            ei === exerciseIndex ? { ...ex, sets: ex.sets.slice(0, -1) } : ex
          )
        }
      }
    })
  }, [])

  const goToExercise = useCallback((index) => {
    setData((prev) => {
      const active = prev.activeSession
      if (!active) return prev
      const clamped = Math.min(active.exercises.length - 1, Math.max(0, index))
      if (clamped === active.currentIndex) return prev
      return { ...prev, activeSession: { ...active, currentIndex: clamped } }
    })
  }, [])

  const skipRest = useCallback(() => {
    setData((prev) => (prev.activeSession?.rest ? { ...prev, activeSession: { ...prev.activeSession, rest: null } } : prev))
  }, [])

  const adjustRest = useCallback((deltaSec) => {
    setData((prev) => {
      const active = prev.activeSession
      if (!active?.rest || active.pausedAt) return prev
      const now = Date.now()
      const durationSec = Math.max(1, active.rest.durationSec + deltaSec)
      if (active.rest.remainingMs != null) {
        return {
          ...prev,
          activeSession: { ...active, rest: { ...active.rest, durationSec, remainingMs: Math.max(0, active.rest.remainingMs + deltaSec * 1000) } }
        }
      }
      return {
        ...prev,
        activeSession: { ...active, rest: { ...active.rest, durationSec, endsAt: Math.max(now, (active.rest.endsAt || now) + deltaSec * 1000) } }
      }
    })
  }, [])

  const pauseSession = useCallback(() => {
    setData((prev) => {
      const active = prev.activeSession
      if (!active || active.pausedAt) return prev
      const now = Date.now()
      let rest = active.rest
      if (rest && rest.endsAt != null) {
        rest = { ...rest, remainingMs: Math.max(0, rest.endsAt - now), endsAt: null }
      }
      return { ...prev, activeSession: { ...active, rest, pausedAt: new Date(now).toISOString() } }
    })
  }, [])

  const resumeSession = useCallback(() => {
    setData((prev) => {
      const active = prev.activeSession
      if (!active?.pausedAt) return prev
      const now = Date.now()
      const pausedMs = (active.pausedMs || 0) + Math.max(0, now - new Date(active.pausedAt).getTime())
      let rest = active.rest
      if (rest && rest.remainingMs != null) {
        rest = { ...rest, endsAt: now + Math.max(0, rest.remainingMs), remainingMs: null }
      }
      return { ...prev, activeSession: { ...active, pausedAt: null, pausedMs, rest } }
    })
  }, [])

  const finishSession = useCallback(() => {
    const active = data.activeSession
    if (!active) return null
    const now = new Date()
    let pausedMs = active.pausedMs || 0
    if (active.pausedAt) pausedMs += Math.max(0, now.getTime() - new Date(active.pausedAt).getTime())
    const exercises = active.exercises
      .map((entry) => ({
        exerciseId: entry.exerciseId,
        sets: entry.sets.filter((set) => set.done).map((set) => ({ weight: roundWeight(set.weight), reps: Math.round(set.reps), done: true }))
      }))
      .filter((entry) => entry.sets.length > 0)
    if (!exercises.length) return null
    const session = {
      id: makeId('session'),
      routineId: active.routineId,
      startedAt: active.startedAt,
      finishedAt: now.toISOString(),
      durationSec: Math.max(1, Math.round((now.getTime() - new Date(active.startedAt).getTime() - pausedMs) / 1000)),
      exercises
    }
    setData((prev) => ({ ...prev, sessions: [...prev.sessions, session], activeSession: null }))
    return session.id
  }, [data.activeSession])

  const discardSession = useCallback(() => {
    setData((prev) => ({ ...prev, activeSession: null }))
  }, [])

  const deleteSession = useCallback((sessionId) => {
    setData((prev) => ({ ...prev, sessions: prev.sessions.filter((session) => session.id !== sessionId) }))
  }, [])

  const updateLimits = useCallback((limits) => {
    setData((prev) => ({
      ...prev,
      limits: {
        dumbbell: roundWeight(limits.dumbbell),
        barbell: roundWeight(limits.barbell),
        kettlebell: roundWeight(limits.kettlebell)
      }
    }))
  }, [])

  const updatePreferences = useCallback((patch) => {
    setData((prev) => ({ ...prev, preferences: { ...prev.preferences, ...patch } }))
  }, [])

  const importData = useCallback((nextData) => {
    setData({ ...nextData, activeSession: null })
  }, [])

  const resetData = useCallback(() => {
    setData(createDefaultData())
  }, [])

  const value = useMemo(
    () => ({
      data,
      sessions: data.sessions,
      activeSession: data.activeSession,
      limits: data.limits,
      preferences: data.preferences,
      storageError,
      toast,
      notify,
      dismissToast,
      startSession,
      updateSet,
      toggleSet,
      addSet,
      removeLastSet,
      goToExercise,
      skipRest,
      adjustRest,
      pauseSession,
      resumeSession,
      finishSession,
      discardSession,
      deleteSession,
      updateLimits,
      updatePreferences,
      importData,
      resetData,
      maxSetsPerExercise: MAX_SETS_PER_EXERCISE
    }),
    [
      data,
      storageError,
      toast,
      notify,
      dismissToast,
      startSession,
      updateSet,
      toggleSet,
      addSet,
      removeLastSet,
      goToExercise,
      skipRest,
      adjustRest,
      pauseSession,
      resumeSession,
      finishSession,
      discardSession,
      deleteSession,
      updateLimits,
      updatePreferences,
      importData,
      resetData
    ]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp debe usarse dentro de AppProvider')
  return context
}
