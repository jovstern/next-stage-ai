import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import type { Evaluation, GapAnalysis, ResumeData } from './schemas'

const db = () => getFirestore()

export async function getApplication(uid: string, jobId: string) {
  const snap = await db().doc(`users/${uid}/applications/${jobId}`).get()
  if (!snap.exists) throw new Error('Application not found')
  return snap.data() as { company: string; role: string; jdText?: string }
}

export async function getResume(uid: string, resumeId: string) {
  const snap = await db().doc(`users/${uid}/resumes/${resumeId}`).get()
  if (!snap.exists) throw new Error('Resume not found')
  return snap.data() as { kind: 'base' | 'tailored'; data: ResumeData }
}

export interface SaveResumeArgs {
  kind: 'base' | 'tailored'
  title: string
  data: ResumeData
  linkedAppId?: string
  matchScore?: number
  evaluation?: Evaluation
  gap?: GapAnalysis
}

export async function saveResume(uid: string, args: SaveResumeArgs, resumeId?: string) {
  const collection = db().collection(`users/${uid}/resumes`)
  const doc = resumeId ? collection.doc(resumeId) : collection.doc()
  await doc.set(
    {
      ...args,
      updatedAt: FieldValue.serverTimestamp(),
      ...(resumeId ? {} : { createdAt: FieldValue.serverTimestamp() }),
    },
    { merge: true },
  )
  return doc.id
}

export async function appendMessage(
  uid: string,
  threadId: string,
  role: 'user' | 'assistant',
  content: string,
) {
  const thread = db().doc(`users/${uid}/threads/${threadId}`)
  await thread.set(
    { agentType: 'resume', lastMessageAt: FieldValue.serverTimestamp() },
    { merge: true },
  )
  await thread.collection('messages').add({
    role,
    content,
    createdAt: FieldValue.serverTimestamp(),
  })
}

export async function getThreadMessages(uid: string, threadId: string, limit = 20) {
  const snap = await db()
    .collection(`users/${uid}/threads/${threadId}/messages`)
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .get()
  return snap.docs
    .map((d) => d.data() as { role: 'user' | 'assistant'; content: string })
    .reverse()
}
