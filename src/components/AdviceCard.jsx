import { useState } from 'react'
import { WASTE_CLASSES } from '../config.js'
import { alternativeClasses } from '../lib/feedback.js'

// Toont in welke afvalbak de herkende verpakking hoort, met een snelle zelf-check.
export default function AdviceCard({ label, confidence, onFeedback, feedbackStats }) {
  const [step, setStep] = useState('ask') // 'ask' | 'pick' | 'done'
  const [choice, setChoice] = useState(null) // { correct, actualLabel }

  const shownLabel = choice && !choice.correct && choice.actualLabel ? choice.actualLabel : label
  const advice = WASTE_CLASSES[shownLabel]
  if (!advice) return null

  const alternatives = alternativeClasses(label, WASTE_CLASSES)

  function submit(correct, actualLabel = null) {
    setChoice({ correct, actualLabel })
    setStep('done')
    onFeedback?.({ correct, actualLabel })
  }

  return (
    <article className="advice" aria-label="Sorteeradvies">
      <span className="advice-chip" style={{ background: advice.color }} aria-hidden="true" />
      <div>
        <h2 className="advice-bin">{advice.bin}</h2>
        <p className="advice-meta">
          {shownLabel}
          {!choice?.actualLabel && confidence != null && `, ${Math.round(confidence * 100)}% zeker`}
          {choice?.actualLabel && ` (was ${label})`}
        </p>
      </div>
      <p className="advice-tip">{advice.tip}</p>

      {onFeedback && (
        <div className="advice-check">
          {step === 'ask' && (
            <>
              <span className="advice-check-label">Klopt dit advies?</span>
              <div className="advice-check-actions">
                <button type="button" className="check-btn check-btn-yes" onClick={() => submit(true)}>
                  Klopt
                </button>
                <button type="button" className="check-btn check-btn-no" onClick={() => setStep('pick')}>
                  Fout
                </button>
              </div>
            </>
          )}

          {step === 'pick' && (
            <>
              <span className="advice-check-label">Waar hoort het wel?</span>
              <div className="advice-check-actions">
                {alternatives.map((alt) => (
                  <button
                    key={alt.label}
                    type="button"
                    className="check-btn"
                    onClick={() => submit(false, alt.label)}
                  >
                    <span className="check-dot" style={{ background: alt.color }} aria-hidden="true" />
                    {alt.short}
                  </button>
                ))}
                <button type="button" className="check-btn check-btn-cancel" onClick={() => setStep('ask')}>
                  Annuleren
                </button>
              </div>
            </>
          )}

          {step === 'done' && (
            <p className="advice-check-done">
              {choice?.correct
                ? 'Bedankt voor je feedback!'
                : `Aangepast naar ${advice.short} · Bedankt!`}
              {feedbackStats?.total > 0 && (
                <span className="advice-check-stats">
                  {' '}· Jouw check: {feedbackStats.correct}/{feedbackStats.total} juist
                </span>
              )}
            </p>
          )}
        </div>
      )}
    </article>
  )
}
