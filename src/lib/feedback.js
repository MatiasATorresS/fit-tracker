let audioContext = null

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!audioContext) {
    try {
      audioContext = new Ctx()
    } catch {
      return null
    }
  }
  return audioContext
}

/** Debe llamarse tras una interacción del usuario para que el navegador permita el sonido. */
export function unlockAudio() {
  const ctx = getAudioContext()
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {})
}

export function playRestDoneChime() {
  const ctx = getAudioContext()
  if (!ctx) return
  const start = ctx.currentTime + 0.02
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  ;[880, 1174.66].forEach((frequency, index) => {
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = frequency
    const t = start + index * 0.16
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.22, t + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24)
    oscillator.connect(gain)
    gain.connect(ctx.destination)
    oscillator.start(t)
    oscillator.stop(t + 0.26)
  })
}

export function vibrate(pattern) {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  try {
    navigator.vibrate(pattern)
  } catch {
    // Algunos navegadores bloquean la vibración; no es crítico.
  }
}
