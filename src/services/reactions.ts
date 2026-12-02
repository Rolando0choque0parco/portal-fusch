import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth'
import { doc, onSnapshot, runTransaction } from 'firebase/firestore'
import { auth, db } from '../firebase/firebaseConfig'

let signingIn: ReturnType<typeof signInAnonymously> | undefined

export async function visitor() {
  await auth.authStateReady()
  if (auth.currentUser) return auth.currentUser
  signingIn ??= signInAnonymously(auth).finally(() => { signingIn = undefined })
  return (await signingIn).user
}

export function useReaction(target: string) {
  const [uid, setUid] = useState<string>()
  const [count, setCount] = useState<number>()
  const [legacyCount, setLegacyCount] = useState(0)
  const [liked, setLiked] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => onAuthStateChanged(auth, user => setUid(user?.uid)), [])
  useEffect(() => onSnapshot(doc(db, 'reactions', target), snapshot => {
    setCount(snapshot.data()?.count ?? 0)
  }, () => setError('No pudimos cargar las reacciones.')), [target])
  useEffect(() => {
    if (target !== 'portal') return
    return onSnapshot(doc(db, 'portal_stats', 'likes'), snapshot => {
      setLegacyCount(snapshot.data()?.count ?? 0)
    }, () => {})
  }, [target])
  useEffect(() => {
    if (!uid) return
    return onSnapshot(doc(db, 'reactions', target, 'votes', uid), snapshot => {
      setLiked(snapshot.exists())
    }, () => {})
  }, [target, uid])

  async function toggle() {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const user = await visitor()
      const summary = doc(db, 'reactions', target)
      const vote = doc(summary, 'votes', user.uid)
      await runTransaction(db, async transaction => {
        const currentVote = await transaction.get(vote)
        const currentSummary = await transaction.get(summary)
        const previous = currentSummary.data()?.count ?? 0
        if (currentVote.exists()) transaction.delete(vote)
        else transaction.set(vote, { active: true })
        transaction.set(summary, { count: previous + (currentVote.exists() ? -1 : 1) })
      })
    } catch (reason) {
      const code = typeof reason === 'object' && reason && 'code' in reason ? reason.code : ''
      setError(code === 'auth/operation-not-allowed'
        ? 'Las reacciones aún no están habilitadas.'
        : 'No se pudo guardar tu reacción. Intenta nuevamente.')
    } finally {
      setBusy(false)
    }
  }

  return { count: count === undefined ? undefined : count + legacyCount, liked: !!uid && liked, busy, error, toggle }
}
