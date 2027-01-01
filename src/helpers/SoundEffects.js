export const SoundEnabledStorageKey = 'soundEnabled'

// Japanese Yo pentatonic scale (D5 -> G6) for crisp, musical combo chimes
const YO_SCALE = [587.33, 659.25, 783.99, 880.0, 987.77, 1174.66, 1318.51, 1567.98]

let sharedAudioCtx = null

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new Ctx()
    } catch {
      return null
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {})
  }
  return sharedAudioCtx
}

export function loadSoundEnabled() {
  try {
    const raw = localStorage.getItem(SoundEnabledStorageKey)
    return raw === null ? true : raw === 'true'
  } catch {
    return true
  }
}

export function saveSoundEnabled(enabled) {
  try {
    localStorage.setItem(SoundEnabledStorageKey, String(Boolean(enabled)))
  } catch {
    // ignore storage failures
  }
}

function playTone(ctx, { freq, endFreq, type = 'triangle', startOffset = 0, duration = 0.16, peakGain = 0.14 }) {
  const now = ctx.currentTime + startOffset
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration)
  }

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.start(now)
  osc.stop(now + duration + 0.02)
}

export function playCorrect(enabled, streak = 1, isQuick = false) {
  if (!enabled) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const idx = Math.min(Math.max(0, streak - 1), YO_SCALE.length - 1)
    const rootFreq = YO_SCALE[idx]

    // Warm plucked chime
    playTone(ctx, { freq: rootFreq, type: 'triangle', duration: 0.19, peakGain: 0.13 })
    playTone(ctx, { freq: rootFreq * 2, type: 'sine', startOffset: 0.01, duration: 0.11, peakGain: 0.045 })

    if (isQuick || streak >= 5) {
      const sparkleIdx = Math.min(idx + 2, YO_SCALE.length - 1)
      playTone(ctx, { freq: YO_SCALE[sparkleIdx], type: 'sine', startOffset: 0.055, duration: 0.15, peakGain: 0.07 })
    }
  } catch {
    // ignore audio playback errors
  }
}

export function playIncorrect(enabled) {
  if (!enabled) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    // Gentle damped wooden thud (informative, never harsh)
    playTone(ctx, { freq: 245, endFreq: 165, type: 'triangle', duration: 0.18, peakGain: 0.13 })
    playTone(ctx, { freq: 185, endFreq: 130, type: 'sine', startOffset: 0.04, duration: 0.16, peakGain: 0.09 })
  } catch {
    // ignore
  }
}

export function playFever(enabled) {
  if (!enabled) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const notes = [587.33, 783.99, 880.0, 1174.66]
    notes.forEach((freq, i) => {
      playTone(ctx, { freq, type: 'triangle', startOffset: i * 0.055, duration: 0.24, peakGain: 0.11 })
    })
  } catch {
    // ignore
  }
}

export function playUndo(enabled) {
  if (!enabled) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    playTone(ctx, { freq: 340, endFreq: 520, type: 'sine', duration: 0.11, peakGain: 0.08 })
  } catch {
    // ignore
  }
}

export function playRoundComplete(enabled, grade = 'B') {
  if (!enabled) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    // Hanko taiko thump
    playTone(ctx, { freq: 150, endFreq: 68, type: 'sine', duration: 0.22, peakGain: 0.18 })

    const fanfare =
      grade === 'S'
        ? [587.33, 783.99, 880.0, 1174.66, 1567.98]
        : grade === 'A'
          ? [587.33, 783.99, 987.77, 1174.66]
          : grade === 'B'
            ? [587.33, 783.99, 880.0]
            : [587.33, 659.25]

    fanfare.forEach((freq, i) => {
      playTone(ctx, {
        freq,
        type: 'triangle',
        startOffset: 0.07 + i * 0.07,
        duration: 0.28,
        peakGain: 0.11
      })
    })
  } catch {
    // ignore
  }
}

export function playLevelUp(enabled) {
  if (!enabled) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const notes = [587.33, 659.25, 880.0, 1174.66, 1318.51, 1567.98]
    notes.forEach((freq, i) => {
      playTone(ctx, { freq, type: 'triangle', startOffset: i * 0.065, duration: 0.3, peakGain: 0.12 })
    })
  } catch {
    // ignore
  }
}

export function playBadgeUnlock(enabled) {
  if (!enabled) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    playTone(ctx, { freq: 880, type: 'sine', startOffset: 0, duration: 0.18, peakGain: 0.09 })
    playTone(ctx, { freq: 1318.51, type: 'sine', startOffset: 0.08, duration: 0.28, peakGain: 0.1 })
  } catch {
    // ignore
  }
}

export function playTick(enabled, urgent = false) {
  if (!enabled) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    playTone(ctx, {
      freq: urgent ? 1040 : 760,
      endFreq: urgent ? 880 : 640,
      type: 'triangle',
      duration: 0.055,
      peakGain: urgent ? 0.1 : 0.06
    })
  } catch {
    // ignore
  }
}

export function playBlitzEnd(enabled) {
  if (!enabled) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    playTone(ctx, { freq: 987.77, type: 'sine', startOffset: 0, duration: 0.32, peakGain: 0.13 })
    playTone(ctx, { freq: 783.99, type: 'triangle', startOffset: 0.14, duration: 0.42, peakGain: 0.13 })
  } catch {
    // ignore
  }
}
