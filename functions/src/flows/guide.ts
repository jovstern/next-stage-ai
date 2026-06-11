import { z } from 'genkit'
import { getFirestore } from 'firebase-admin/firestore'
import { ai, generateResilient } from '../genkit'
import {
  GuideAgentInputSchema,
  GuideAgentOutputSchema,
  type GuideAgentOutput,
} from '../schemas'

const APP_MAP = `next-stage-ai is a job-search copilot. Features and where to find them:
- Dashboard (/): pipeline KPIs, stale applications needing follow-up, setup checklist
- Job Tracker (/jobs): kanban board (drag cards between Saved/Applied/Interview/Offer/Rejected) or table view; "Add job" stores the job description (JD) which powers the AI features; click a card for notes, status, and AI actions
- Resume Studio (/resume): upload an existing resume (PDF) or build one by chatting; "Tailor to a tracked job" rewrites it for a specific JD with an honesty-checked match score; "What am I missing" runs a gap analysis; Export PDF
- Learning Paths (/learn): generate a milestone-based study roadmap from a tracked job's JD or any target role; check off milestones to track progress
- Settings (/settings): target role (personalizes agents), theme`

function requireUid(context: { auth?: { uid?: string } }): string {
  const uid = context.auth?.uid
  if (!uid) throw new Error('Unauthenticated')
  return uid
}

async function userSummary(uid: string): Promise<string> {
  const db = getFirestore()
  const [apps, resumes, paths] = await Promise.all([
    db.collection(`users/${uid}/applications`).count().get(),
    db.collection(`users/${uid}/resumes`).count().get(),
    db.collection(`users/${uid}/learningPaths`).count().get(),
  ])
  return `User state: ${apps.data().count} tracked jobs, ${resumes.data().count} resumes, ${paths.data().count} learning paths.`
}

export const guideFlow = ai.defineFlow(
  {
    name: 'guideFlow',
    inputSchema: GuideAgentInputSchema,
    outputSchema: GuideAgentOutputSchema,
  },
  async (input, { context }): Promise<GuideAgentOutput> => {
    const uid = requireUid(context as { auth?: { uid?: string } })
    const summary = await userSummary(uid)

    const history = (input.history ?? [])
      .slice(-10)
      .map((m) => `${m.role}: ${m.content}`)
      .join('\n')

    const { output } = await generateResilient('guide', {
      system:
        `You are the in-app guide for next-stage-ai. Help the user use the app and make progress in their job search. ` +
        `Be concise (2-4 sentences), concrete, and reference app features by name and location. ` +
        `If the user asks for something the app does, tell them exactly where to click. ` +
        `If they ask career questions, give brief practical advice and point to the relevant agent (Resume Studio / Learning Paths).\n\n${APP_MAP}`,
      prompt: [
        { text: `${summary}\nUser is currently on route: ${input.route}` },
        ...(history ? [{ text: `Conversation so far:\n${history}` }] : []),
        { text: `User: ${input.message}` },
      ],
      output: { schema: z.object({ reply: z.string() }) },
    })
    if (!output) throw new Error('Guide generation failed')
    return output
  },
)
