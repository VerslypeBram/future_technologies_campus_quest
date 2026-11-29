// Subtiele geluidseffecten via de ingebouwde Web Audio API (geen externe audiobestanden).

const MUTED_KEY = 'smart-sort-quest:muted'

let audioCtx = null

function getAudioContextClass() {
  if (typeof window === 'undefined') return null
  return window.AudioContext || window.webkitAudioContext || null
}

function ensureContext() {
  if (audioCtx && audioCtx.state !== 'closed') return audioCtx
  const AudioCtx = getAudioContextClass()
  if (!AudioCtx) return null
  try {
    audioCtx = new AudioCtx()
    return audioCtx
  } catch {
    return null
  }
}

/**
 * Ontgrendelt de AudioContext na een gebruikersinteractie (nodig op o.a. iOS Safari).
 * Faalt stil als audio niet beschikbaar is.
 */
export function unlockAudio() {
  const ctx = ensureContext()
  if (!ctx) return
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }
}

function playTone(ctx, freq, startOffset, duration, peakGain = 0.12) {
  const now = ctx.currentTime + startOffset
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(freq, now)

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
}

/**
 * Speelt een kort succesgeluidje af wanneer een verpakking in de vuilbak landt.
 * Bij een streak-mijlpaal klinkt een extra derde noot.
 */
export function playSuccess({ milestone = false } = {}) {
  const ctx = ensureContext()
  if (!ctx) return
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }
  if (ctx.state !== 'running') return

  // C5 -> E5 (en G5 bij een mijlpaal)
  const notes = milestone ? [523.25, 659.25, 783.99] : [523.25, 659.25]
  notes.forEach((freq, i) => {
    playTone(ctx, freq, i * 0.09, i === notes.length - 1 ? 0.22 : 0.12)
  })
}

export function loadMuted() {
  try {
    return window.localStorage.getItem(MUTED_KEY) === 'true'
  } catch {
    return false
  }
}

export function saveMuted(muted) {
  try {
    window.localStorage.setItem(MUTED_KEY, muted ? 'true' : 'false')
  } catch {
    // negeer als opslag geblokkeerd is (bv. privémodus)
  }
}

// Alleen voor testen: reset de gedeelde AudioContext.
export function _resetAudioForTest() {
  audioCtx = null
}
