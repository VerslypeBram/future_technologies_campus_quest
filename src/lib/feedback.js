// Lokale feedback-statistieken (in localStorage) en hulpfuncties voor de zelf-check.

const STATS_KEY = 'smart-sort-quest:feedback-stats'

export function loadFeedbackStats() {
  try {
    const raw = window.localStorage.getItem(STATS_KEY)
    if (!raw) return { total: 0, correct: 0 }
    const parsed = JSON.parse(raw)
    if (typeof parsed?.total !== 'number' || typeof parsed?.correct !== 'number') {
      return { total: 0, correct: 0 }
    }
    return { total: Math.max(0, parsed.total), correct: Math.max(0, parsed.correct) }
  } catch {
    return { total: 0, correct: 0 }
  }
}

export function saveFeedbackStats(stats) {
  try {
    window.localStorage.setItem(STATS_KEY, JSON.stringify(stats))
  } catch {
    // negeer als opslag geblokkeerd is (bv. privémodus)
  }
}

export function recordFeedback(stats, isCorrect) {
  return {
    total: stats.total + 1,
    correct: stats.correct + (isCorrect ? 1 : 0),
  }
}

/** Geeft de overige afvalklassen terug om uit te kiezen wanneer het model fout zat. */
export function alternativeClasses(predictedLabel, wasteClasses) {
  return Object.entries(wasteClasses)
    .filter(([label]) => label !== predictedLabel)
    .map(([label, info]) => ({ label, ...info }))
}
