import { describe, expect, it } from 'vitest'
import { alternativeClasses, recordFeedback } from './feedback.js'

describe('recordFeedback', () => {
  it('hoogt total en correct op bij juiste voorspelling', () => {
    expect(recordFeedback({ total: 2, correct: 1 }, true)).toEqual({ total: 3, correct: 2 })
  })

  it('hoogt enkel total op bij foute voorspelling', () => {
    expect(recordFeedback({ total: 2, correct: 1 }, false)).toEqual({ total: 3, correct: 1 })
  })
})

describe('alternativeClasses', () => {
  const classes = {
    PMD: { short: 'PMD', color: '#2563eb' },
    'Papier/Karton': { short: 'Papier', color: '#b45309' },
    Restafval: { short: 'Rest', color: '#475569' },
  }

  it('sluit de voorspelde klasse uit en behoudt de andere twee', () => {
    const others = alternativeClasses('PMD', classes)
    expect(others.map((c) => c.label)).toEqual(['Papier/Karton', 'Restafval'])
  })
})
