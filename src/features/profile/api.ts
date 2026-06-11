import { doc, onSnapshot, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'

export interface UserProfile {
  targetRole: string
  onboardingDismissed: boolean
}

const DEFAULT_PROFILE: UserProfile = {
  targetRole: '',
  onboardingDismissed: false,
}

export const profileKey = (uid: string) => ['profile', uid] as const

export function subscribeToProfile(
  uid: string,
  onData: (profile: UserProfile) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => onData({ ...DEFAULT_PROFILE, ...snap.data() }),
    onError,
  )
}

export function updateProfile(uid: string, updates: Partial<UserProfile>) {
  return setDoc(doc(db, 'users', uid), updates, { merge: true })
}
