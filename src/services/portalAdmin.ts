import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import { auth, db } from '../firebase/firebaseConfig'

export function usePortalAdmin() {
  const [access, setAccess] = useState<{ uid: string; email: string } | null | undefined>()

  useEffect(() => {
    let unsubscribeRole: (() => void) | undefined
    const unsubscribeAuth = onAuthStateChanged(auth, user => {
      unsubscribeRole?.()
      if (!user || user.isAnonymous) {
        setAccess(null)
        return
      }
      setAccess(undefined)
      unsubscribeRole = onSnapshot(doc(db, 'portalAdmins', user.uid), snapshot => {
        setAccess(snapshot.exists() ? { uid: user.uid, email: user.email ?? '' } : null)
      }, () => setAccess(null))
    })
    return () => {
      unsubscribeRole?.()
      unsubscribeAuth()
    }
  }, [])

  return access
}
