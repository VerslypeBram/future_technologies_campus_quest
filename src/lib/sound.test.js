import { afterEach, describe, expect, it, vi } from 'vitest'
import { _resetAudioForTest, playSuccess, unlockAudio } from './sound.js'

function createMockContext(state = 'running') {
  const osc = {
    type: 'sine',
    frequency: { setValueAtTime: vi.fn() },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  }
  const gain = {
    gain: {
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
    connect: vi.fn(),
  }
  return {
    state,
    currentTime: 0,
    resume: vi.fn().mockResolvedValue(undefined),
    createOscillator: vi.fn(() => ({ ...osc })),
    createGain: vi.fn(() => ({ ...gain })),
    destination: {},
  }
}

describe('sound', () => {
  afterEach(() => {
    _resetAudioForTest()
    vi.unstubAllGlobals()
  })

  it('faalt stil zonder AudioContext', () => {
    vi.stubGlobal('window', {})
    expect(() => unlockAudio()).not.toThrow()
    expect(() => playSuccess()).not.toThrow()
  })

  it('speelt 2 noten bij een gewone scan en 3 noten bij een mijlpaal', () => {
    const ctx = createMockContext('running')
    vi.stubGlobal('window', {
      AudioContext: vi.fn(function () {
        return ctx
      }),
    })

    playSuccess({ milestone: false })
    expect(ctx.createOscillator).toHaveBeenCalledTimes(2)

    ctx.createOscillator.mockClear()
    playSuccess({ milestone: true })
    expect(ctx.createOscillator).toHaveBeenCalledTimes(3)
  })

  it('probeert een gepauzeerde AudioContext te hervatten bij unlockAudio', () => {
    const ctx = createMockContext('suspended')
    vi.stubGlobal('window', {
      AudioContext: vi.fn(function () {
        return ctx
      }),
    })

    unlockAudio()
    expect(ctx.resume).toHaveBeenCalledTimes(1)
  })
})
