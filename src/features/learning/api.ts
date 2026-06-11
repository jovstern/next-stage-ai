import {
  collection,
  doc,
  deleteDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import { httpsCallable } from 'firebase/functions'
import { db, functions } from '@/lib/firebase'
import type {
  LearningAgentRequest,
  LearningAgentResponse,
  LearningMilestone,
  LearningPathDoc,
} from './types'

export const learningPathsKey = (uid: string) => ['learningPaths', uid] as const

function toMillis(value: unknown): number {
  if (value && typeof value === 'object' && 'toMillis' in value) {
    return (value as { toMillis: () => number }).toMillis()
  }
  return Date.now()
}

function snapshotToPath(snap: QueryDocumentSnapshot<DocumentData>): LearningPathDoc {
  const data = snap.data()
  return {
    id: snap.id,
    title: data.title ?? 'Learning path',
    overview: data.overview ?? '',
    jobId: data.jobId ?? null,
    milestones: data.milestones ?? [],
    createdAt: toMillis(data.createdAt),
    updatedAt: toMillis(data.updatedAt),
  }
}

export function subscribeToLearningPaths(
  uid: string,
  onData: (paths: LearningPathDoc[]) => void,
  onError: (error: Error) => void,
) {
  const q = query(collection(db, 'users', uid, 'learningPaths'), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    (snapshot) => onData(snapshot.docs.map(snapshotToPath)),
    onError,
  )
}

export function updateMilestones(uid: string, pathId: string, milestones: LearningMilestone[]) {
  return updateDoc(doc(db, 'users', uid, 'learningPaths', pathId), {
    milestones,
    updatedAt: serverTimestamp(),
  })
}

export function deleteLearningPath(uid: string, pathId: string) {
  return deleteDoc(doc(db, 'users', uid, 'learningPaths', pathId))
}

const learningAgentCallable = httpsCallable<LearningAgentRequest, LearningAgentResponse>(
  functions,
  'learningAgent',
)

export async function callLearningAgent(
  request: LearningAgentRequest,
  onChunk: (text: string) => void,
): Promise<LearningAgentResponse> {
  const { stream, data } = await learningAgentCallable.stream(request)
  for await (const chunk of stream) {
    onChunk(chunk as string)
  }
  return await data
}
