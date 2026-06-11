import { z } from 'genkit'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import { ai, generateResilient } from '../genkit'
import {
  LearningAgentInputSchema,
  LearningAgentOutputSchema,
  LearningPathSchema,
  type LearningAgentOutput,
} from '../schemas'
import { getApplication, getResume } from '../firestore'

function requireUid(context: { auth?: { uid?: string } }): string {
  const uid = context.auth?.uid
  if (!uid) throw new Error('Unauthenticated')
  return uid
}

export const learningFlow = ai.defineFlow(
  {
    name: 'learningFlow',
    inputSchema: LearningAgentInputSchema,
    outputSchema: LearningAgentOutputSchema,
    streamSchema: z.string(),
  },
  async (input, { sendChunk, context }): Promise<LearningAgentOutput> => {
    const uid = requireUid(context as { auth?: { uid?: string } })
    if (!input.jobId && !input.targetRole) {
      throw new Error('Provide a tracked job or a target role')
    }

    let goal: string
    let jobRef: { company: string; role: string } | undefined
    if (input.jobId) {
      const job = await getApplication(uid, input.jobId)
      if (!job.jdText) throw new Error('This job has no description — add one on the job page first')
      goal = `the specific job below:\nRole: ${job.role} @ ${job.company}\nJob description:\n${job.jdText}`
      jobRef = { company: job.company, role: job.role }
    } else {
      goal = `the target role/topic: ${input.targetRole}`
    }

    let known = ''
    if (input.resumeId) {
      const resume = await getResume(uid, input.resumeId).catch(() => null)
      if (resume) {
        known = `\nThe learner's current resume (skip what they already know, build on it):\n${JSON.stringify(resume.data)}`
      }
    }

    sendChunk(jobRef ? `Building a learning path for ${jobRef.role} at ${jobRef.company}…` : 'Building your learning path…')

    const { output } = await generateResilient('learning', {
      system:
        'You are a senior engineer designing a practical, focused learning path for a tech job seeker. ' +
        'Order milestones from foundational to advanced. Each milestone is concrete and verifiable ' +
        '(build X, implement Y) — not "read about Z". Recommend only real, well-known resources ' +
        '(official docs, MDN, freeCodeCamp, roadmap.sh, well-known courses). Realistic hour estimates; ' +
        'total path should be achievable in 2-6 weeks of evening study.',
      prompt: [{ text: `Design a learning path for ${goal}${known}` }],
      output: { schema: LearningPathSchema },
    })
    if (!output) throw new Error('Failed to generate learning path')

    sendChunk('Saving your path…')
    const doc = getFirestore().collection(`users/${uid}/learningPaths`).doc()
    const totalHours = output.milestones.reduce((sum, m) => sum + m.estHours, 0)
    await doc.set({
      ...output,
      jobId: input.jobId ?? null,
      milestones: output.milestones.map((m) => ({ ...m, done: false })),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    })

    return {
      reply: `Your path "${output.title}" is ready: ${output.milestones.length} milestones, ~${totalHours} hours total. ${output.overview}`,
      pathId: doc.id,
      path: output,
    }
  },
)
