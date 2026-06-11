import {
  collection,
  onSnapshot,
  orderBy,
  query,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import { httpsCallable } from 'firebase/functions'
import { db, functions } from '@/lib/firebase'
import type { ResumeAgentRequest, ResumeAgentResponse, ResumeDoc } from './types'

export const resumesKey = (uid: string) => ['resumes', uid] as const

function toMillis(value: unknown): number {
  if (value && typeof value === 'object' && 'toMillis' in value) {
    return (value as { toMillis: () => number }).toMillis()
  }
  return Date.now()
}

function snapshotToResume(snap: QueryDocumentSnapshot<DocumentData>): ResumeDoc {
  const data = snap.data()
  return {
    id: snap.id,
    kind: data.kind ?? 'base',
    title: data.title ?? 'Resume',
    data: data.data,
    linkedAppId: data.linkedAppId,
    matchScore: data.matchScore,
    evaluation: data.evaluation,
    createdAt: toMillis(data.createdAt),
    updatedAt: toMillis(data.updatedAt),
  }
}

export function subscribeToResumes(
  uid: string,
  onData: (resumes: ResumeDoc[]) => void,
  onError: (error: Error) => void,
) {
  const q = query(collection(db, 'users', uid, 'resumes'), orderBy('updatedAt', 'desc'))
  return onSnapshot(
    q,
    (snapshot) => onData(snapshot.docs.map(snapshotToResume)),
    onError,
  )
}

const resumeAgentCallable = httpsCallable<ResumeAgentRequest, ResumeAgentResponse>(
  functions,
  'resumeAgent',
)

/** Call the resume agent, streaming status/text chunks via onChunk. */
export async function callResumeAgent(
  request: ResumeAgentRequest,
  onChunk: (text: string) => void,
): Promise<ResumeAgentResponse> {
  const { stream, data } = await resumeAgentCallable.stream(request)
  for await (const chunk of stream) {
    onChunk(chunk as string)
  }
  return await data
}
