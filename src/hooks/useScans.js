import { useCallback, useEffect, useState } from 'react'
import { saveFeedback, saveScan, watchScanCount, watchUser } from '../lib/firebase.js'

// Anonieme gebruiker + live aantal gesorteerde verpakkingen uit Firestore.
// saveScan bewaart per scan ook de punten, maar die worden niet getoond.
export default function useScans() {
  const [uid, setUid] = useState(null)
  const [count, setCount] = useState(0)
  const [error, setError] = useState(null)

  useEffect(
    () =>
      watchUser((id, err) => {
        if (err) {
          console.error(err)
          setError('Inloggen bij Firebase mislukt. Scans worden niet opgeslagen.')
        } else setUid(id)
      }),
    [],
  )

  useEffect(() => (uid ? watchScanCount(uid, setCount) : undefined), [uid])

  const addScan = useCallback(
    (scan) => {
      if (!uid) return Promise.resolve(null)
      return saveScan(uid, scan).catch((err) => {
        console.error(err)
        setError('Scan opslaan mislukt.')
        return null
      })
    },
    [uid],
  )

  const addFeedback = useCallback(
    (feedback) => {
      if (!uid || !feedback?.scanId) return Promise.resolve()
      return saveFeedback(uid, feedback).catch((err) => {
        console.error(err)
      })
    },
    [uid],
  )

  return { count, addScan, addFeedback, error, ready: Boolean(uid) }
}
