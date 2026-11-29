import { useCallback, useEffect, useRef, useState } from 'react'
import Camera from './components/Camera.jsx'
import AdviceCard from './components/AdviceCard.jsx'
import Bins, { takeSnapshot } from './components/Bins.jsx'
import useModel from './hooks/useModel.js'
import useScans from './hooks/useScans.js'
import { loadFeedbackStats, recordFeedback, saveFeedbackStats } from './lib/feedback.js'
import { nextStreak, pickCompliment, streakMessage } from './lib/praise.js'
import { loadMuted, playSuccess, saveMuted, unlockAudio } from './lib/sound.js'
import { createStabilizer, topPrediction } from './lib/stabilizer.js'
import './scan.css'
import { BACKGROUND_LABEL, DETECTION, POINTS_PER_SCAN, STREAK, WASTE_CLASSES } from './config.js'

function ScanFrame({ frameRef }) {
  return (
    <div ref={frameRef} className="scan-frame" aria-hidden="true">
      <span /><span /><span /><span />
    </div>
  )
}

export default function App() {
  const { model, error } = useModel()
  const { count, addScan, addFeedback, error: scansError } = useScans()
  const [video, setVideo] = useState(null)
  const [predictions, setPredictions] = useState([])
  const [detection, setDetection] = useState({ status: 'idle', label: null, progress: 0 })
  const [confirmed, setConfirmed] = useState(null) // laatste bevestigde herkenning: { id, label, confidence }
  const [feedbackStats, setFeedbackStats] = useState(loadFeedbackStats)
  const scanIdPromiseRef = useRef({ id: null, promise: null })
  const [toss, setToss] = useState(null) // item dat naar de vuilbak vliegt: { id, label, image }
  const [praise, setPraise] = useState(null) // compliment bij de laatste worp: { id, label, text, streak, landed }
  const [muted, setMuted] = useState(loadMuted)
  const mutedRef = useRef(muted)
  const lastTossRef = useRef({ id: null, milestone: false })
  const streak = useRef(null) // { count, at }
  const frameRef = useRef(null)
  const stabilizer = useRef(createStabilizer({ ...DETECTION, backgroundLabel: BACKGROUND_LABEL }))
  const onReady = useCallback((v) => setVideo(v), [])

  // Ontgrendel Web Audio bij de eerste tik op het scherm (nodig op iOS/mobiel).
  useEffect(() => {
    const onFirstTap = () => unlockAudio()
    window.addEventListener('pointerdown', onFirstTap, { once: true, passive: true })
    return () => window.removeEventListener('pointerdown', onFirstTap)
  }, [])

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev
      mutedRef.current = next
      saveMuted(next)
      if (!next) unlockAudio()
      return next
    })
  }, [])

  // Het compliment en eventueel succesgeluid verschijnen pas als de worp in de bak landt.
  const onLand = useCallback((id) => {
    setPraise((p) => (p && p.id === id ? { ...p, landed: true } : p))
    if (!mutedRef.current && lastTossRef.current.id === id) {
      playSuccess({ milestone: lastTossRef.current.milestone })
    }
  }, [])

  // Voorspel periodiek op het huidige camerabeeld.
  useEffect(() => {
    if (!model || !video) return
    const id = setInterval(async () => {
      const preds = await model.predict(video)
      const top = topPrediction(preds)
      const result = stabilizer.current.push(top)
      setPredictions(preds)
      setDetection(result)
      if (result.status === 'confirmed') {
        const id = Date.now()
        streak.current = nextStreak(streak.current, id, STREAK.resetMs)
        const streakMsg = streakMessage(streak.current.count, STREAK.milestones)
        lastTossRef.current = { id, milestone: Boolean(streakMsg) }
        setConfirmed({ id, label: result.label, confidence: top.probability })
        setPraise((prev) => ({
          id,
          label: result.label,
          text: pickCompliment(WASTE_CLASSES[result.label]?.compliments, prev?.text),
          streak: streakMsg,
          landed: false,
        }))
        setToss({ id, label: result.label, image: takeSnapshot(video, frameRef.current) })
        const scanPromise = addScan({ label: result.label, confidence: top.probability, points: POINTS_PER_SCAN })
        scanIdPromiseRef.current = { id, promise: scanPromise }
      }
    }, DETECTION.intervalMs)
    return () => clearInterval(id)
  }, [model, video, addScan])

  const handleFeedback = useCallback(
    async ({ correct, actualLabel }) => {
      if (!confirmed) return
      setFeedbackStats((prev) => {
        const next = recordFeedback(prev, correct)
        saveFeedbackStats(next)
        return next
      })
      const entry = scanIdPromiseRef.current
      if (entry.id !== confirmed.id || !entry.promise) return
      const scanId = await entry.promise
      if (scanId) {
        addFeedback({ scanId, predictedLabel: confirmed.label, correct, actualLabel })
      }
    },
    [confirmed, addFeedback],
  )

  const best = predictions.length ? topPrediction(predictions) : null
  // Tijdens het herkennen van een nieuwe verpakking toont de sheet de voortgang, daarna weer het advies.
  const showAdvice = confirmed && detection.status !== 'detecting'

  return (
    <main className="scan">
      <Camera onReady={onReady}>
        <ScanFrame frameRef={frameRef} />
      </Camera>

      <header className="scan-header">
        <h1 className="scan-title">Smart Sort Quest</h1>
        <div className="scan-header-actions">
          <p className="scan-count" key={count} aria-label={`${count} verpakkingen gesorteerd`}>
            {count} gesorteerd
          </p>
          <button
            type="button"
            className="scan-sound"
            onClick={toggleMute}
            aria-pressed={muted}
            aria-label={muted ? 'Geluid aanzetten' : 'Geluid uitzetten'}
            title={muted ? 'Geluid aanzetten' : 'Geluid uitzetten'}
          >
            {muted ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            )}
          </button>
        </div>
      </header>

      <section className="sheet" aria-label="Scanresultaat">
        <div className="sheet-handle" aria-hidden="true" />
        <Bins
          active={detection.status === 'detecting' ? detection.label : null}
          toss={toss}
          sourceRef={frameRef}
          onLand={onLand}
        />
        {error && <p className="scan-alert" role="alert">{error}</p>}
        {scansError && <p className="scan-alert" role="alert">{scansError}</p>}
        {!error && (
          <div className="sheet-status" role="status">
            {!model && <p>Model laden…</p>}
            {model && detection.status === 'idle' && <p>Houd een lege verpakking in het kader.</p>}
            {model && detection.status === 'detecting' && (
              <>
                <p>
                  Herkennen: <strong>{detection.label}</strong>
                  {best && ` · ${Math.round(best.probability * 100)}%`}
                </p>
                <div className="meter" aria-hidden="true">
                  <span style={{ width: `${Math.round(detection.progress * 100)}%` }} />
                </div>
              </>
            )}
            {model && (detection.status === 'confirmed' || detection.status === 'locked') && (
              <>
                {praise?.landed && (
                  <div key={praise.id} className="praise" style={{ '--praise-color': WASTE_CLASSES[praise.label]?.color }}>
                    <p className="praise-text">{praise.text}</p>
                    {praise.streak && <p className="praise-streak">{praise.streak}</p>}
                  </div>
                )}
                <p>Haal de verpakking weg voor een volgende scan.</p>
              </>
            )}
          </div>
        )}

        {showAdvice && (
          <AdviceCard
            key={confirmed.id}
            label={confirmed.label}
            confidence={confirmed.confidence}
            onFeedback={handleFeedback}
            feedbackStats={feedbackStats}
          />
        )}

        {predictions.length > 0 && (
          <ul className="scores" aria-label="Zekerheid per klasse">
            {predictions.map((p) => {
              const value = Math.round(p.probability * 100)
              return (
                <li key={p.className} className="score-row">
                  <span className="score-name">{p.className}</span>
                  <span className="score-value">{value}%</span>
                  <span className="meter" aria-hidden="true">
                    <span style={{ width: `${value}%` }} />
                  </span>
                </li>
              )
            })}
          </ul>
        )}

        <a className="button button-ghost scan-test" href="/vergelijk">Model testen met eigen foto's</a>
      </section>
    </main>
  )
}
