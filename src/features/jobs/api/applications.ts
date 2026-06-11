import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { JobApplication, JobApplicationInput, JobStatus } from '../types'

export const applicationsKey = (uid: string) => ['applications', uid] as const

function applicationsCollection(uid: string) {
  return collection(db, 'users', uid, 'applications')
}

function toMillis(value: unknown): number {
  if (value && typeof value === 'object' && 'toMillis' in value) {
    return (value as { toMillis: () => number }).toMillis()
  }
  // serverTimestamp() is null in latency-compensated local snapshots
  return Date.now()
}

export function snapshotToApplication(
  snap: QueryDocumentSnapshot<DocumentData>,
): JobApplication {
  const data = snap.data()
  return {
    id: snap.id,
    company: data.company ?? '',
    role: data.role ?? '',
    status: data.status ?? 'saved',
    url: data.url || undefined,
    location: data.location || undefined,
    salary: data.salary || undefined,
    jdText: data.jdText || undefined,
    notes: data.notes || undefined,
    createdAt: toMillis(data.createdAt),
    updatedAt: toMillis(data.updatedAt),
    statusChangedAt: toMillis(data.statusChangedAt),
  }
}

export function subscribeToApplications(
  uid: string,
  onData: (applications: JobApplication[]) => void,
  onError: (error: Error) => void,
) {
  const q = query(applicationsCollection(uid), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    (snapshot) => onData(snapshot.docs.map(snapshotToApplication)),
    onError,
  )
}

export function addApplication(uid: string, input: JobApplicationInput) {
  return addDoc(applicationsCollection(uid), {
    ...input,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    statusChangedAt: serverTimestamp(),
  })
}

export function updateApplication(
  uid: string,
  id: string,
  updates: Partial<JobApplicationInput>,
) {
  return updateDoc(doc(applicationsCollection(uid), id), {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

export function updateApplicationStatus(uid: string, id: string, status: JobStatus) {
  return updateDoc(doc(applicationsCollection(uid), id), {
    status,
    updatedAt: serverTimestamp(),
    statusChangedAt: serverTimestamp(),
  })
}

export function deleteApplication(uid: string, id: string) {
  return deleteDoc(doc(applicationsCollection(uid), id))
}
