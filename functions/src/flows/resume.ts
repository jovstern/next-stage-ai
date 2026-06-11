import { z } from 'genkit'
import { ai, generateResilient } from '../genkit'
import {
  EvaluationSchema,
  ResumeAgentInputSchema,
  ResumeAgentOutputSchema,
  ResumeDataSchema,
  GapAnalysisSchema,
  type Evaluation,
  type ResumeAgentInput,
  type ResumeAgentOutput,
  type ResumeData,
} from '../schemas'
import {
  appendMessage,
  getApplication,
  getResume,
  getThreadMessages,
  saveResume,
} from '../firestore'

const REVISE_THRESHOLD = 75

function requireUid(context: { auth?: { uid?: string } }): string {
  const uid = context.auth?.uid
  if (!uid) throw new Error('Unauthenticated')
  return uid
}

export const resumeFlow = ai.defineFlow(
  {
    name: 'resumeFlow',
    inputSchema: ResumeAgentInputSchema,
    outputSchema: ResumeAgentOutputSchema,
    streamSchema: z.string(),
  },
  async (input, { sendChunk, context }): Promise<ResumeAgentOutput> => {
    const uid = requireUid(context as { auth?: { uid?: string } })

    switch (input.mode) {
      case 'parse':
        return parseResume(uid, input, sendChunk)
      case 'build':
        return buildResume(uid, input, sendChunk)
      case 'tailor':
        return tailorResume(uid, input, sendChunk)
      case 'gap':
        return gapAnalysis(uid, input, sendChunk)
    }
  },
)

type Chunk = (text: string) => void

async function parseResume(
  uid: string,
  input: ResumeAgentInput,
  sendChunk: Chunk,
): Promise<ResumeAgentOutput> {
  if (!input.file && !input.rawText) throw new Error('parse mode requires file or rawText')
  sendChunk('Reading your resume…')

  const source = input.file
    ? [
        { media: { url: `data:${input.file.mimeType};base64,${input.file.base64}` } },
        { text: 'Extract the resume from this document.' },
      ]
    : [{ text: `Extract the resume from this text:\n\n${input.rawText}` }]

  const { output } = await generateResilient('resume', {
    system:
      'You are an expert resume parser. Extract the candidate resume into the structured schema. ' +
      'Preserve original wording of bullets. Use empty strings/arrays for missing fields — never invent facts.',
    prompt: source,
    output: { schema: ResumeDataSchema },
  })
  if (!output) throw new Error('Failed to parse resume')

  sendChunk('Saving…')
  const resumeId = await saveResume(uid, {
    kind: 'base',
    title: 'Base resume',
    data: output,
  })

  return {
    reply: `I've imported your resume${output.fullName ? `, ${output.fullName.split(' ')[0]}` : ''}. Review it on the right — you can refine any section by chatting with me, or tailor it to a tracked job.`,
    resumeId,
    resume: output,
  }
}

async function buildResume(
  uid: string,
  input: ResumeAgentInput,
  sendChunk: Chunk,
): Promise<ResumeAgentOutput> {
  if (!input.message || !input.threadId) throw new Error('build mode requires message + threadId')

  const history = await getThreadMessages(uid, input.threadId)
  await appendMessage(uid, input.threadId, 'user', input.message)

  let current: ResumeData | undefined
  if (input.resumeId) {
    current = (await getResume(uid, input.resumeId)).data
  }

  const { output } = await generateResilient('resume', {
    system:
      'You are a friendly expert resume coach helping a tech job seeker build their resume through conversation. ' +
      'Rules: write impact-focused bullets (action verb + what + measurable result). Never invent employers, dates, or numbers — ' +
      'ask the user for specifics instead. Keep replies short and end with one focused question when information is missing. ' +
      'Always return the complete updated resume reflecting everything known so far.',
    prompt: [
      { text: `Current resume state:\n${current ? JSON.stringify(current) : '(empty — starting from scratch)'}` },
      { text: `Conversation so far:\n${history.map((m) => `${m.role}: ${m.content}`).join('\n')}` },
      { text: `User: ${input.message}` },
    ],
    output: {
      schema: z.object({ reply: z.string(), resume: ResumeDataSchema }),
    },
  })
  if (!output) throw new Error('Generation failed')

  await appendMessage(uid, input.threadId, 'assistant', output.reply)
  const resumeId = await saveResume(
    uid,
    { kind: 'base', title: 'Base resume', data: output.resume },
    input.resumeId ?? undefined,
  )

  return { reply: output.reply, resumeId, resume: output.resume }
}

async function tailorResume(
  uid: string,
  input: ResumeAgentInput,
  sendChunk: Chunk,
): Promise<ResumeAgentOutput> {
  if (!input.resumeId || !input.jobId) throw new Error('tailor mode requires resumeId + jobId')

  const [base, job] = await Promise.all([
    getResume(uid, input.resumeId),
    getApplication(uid, input.jobId),
  ])
  if (!job.jdText) throw new Error('This job has no description — add one on the job page first')

  sendChunk(`Tailoring your resume for ${job.role} at ${job.company}…`)

  const tailorOnce = async (critique?: Evaluation) => {
    const { output } = await generateResilient('resume', {
      system:
        'You are an expert resume writer optimizing a resume for a specific job description. ' +
        'Reorder and rewrite to emphasize relevant experience, mirror the JD\'s key terms where truthful (ATS optimization), ' +
        'and lead bullets with the most relevant impact. NEVER fabricate experience, skills, employers, or numbers — ' +
        'only reframe what exists in the base resume.',
      prompt: [
        { text: `Base resume:\n${JSON.stringify(base.data)}` },
        { text: `Job description (${job.role} @ ${job.company}):\n${job.jdText}` },
        ...(critique
          ? [
              {
                text:
                  `A reviewer scored the previous attempt ${critique.score}/100.` +
                  (critique.fabrications.length
                    ? `\nFABRICATED CLAIMS — you MUST remove every one of these; rephrase using only base-resume facts:\n- ${critique.fabrications.join('\n- ')}`
                    : '') +
                  (critique.issues.length
                    ? `\nOther issues to fix:\n- ${critique.issues.join('\n- ')}`
                    : ''),
              },
            ]
          : []),
      ],
      output: { schema: ResumeDataSchema },
    })
    if (!output) throw new Error('Tailoring failed')
    return output
  }

  // Self-evaluation loop: critic scores the draft; auto-revise on low score OR any fabrication
  let tailored = await tailorOnce()
  sendChunk('Evaluating the result…')
  let evaluation = await critiqueResume(tailored, job.jdText, base.data)

  for (let pass = 0; pass < 2; pass++) {
    if (evaluation.score >= REVISE_THRESHOLD && evaluation.fabrications.length === 0) break
    sendChunk(
      evaluation.fabrications.length
        ? `Found ${evaluation.fabrications.length} unsupported claims — fixing…`
        : `Score ${evaluation.score}/100 — revising…`,
    )
    tailored = await tailorOnce(evaluation)
    evaluation = await critiqueResume(tailored, job.jdText, base.data)
  }

  const resumeId = await saveResume(uid, {
    kind: 'tailored',
    title: `${job.role} @ ${job.company}`,
    data: tailored,
    linkedAppId: input.jobId,
    matchScore: evaluation.score,
    evaluation,
  })

  return {
    reply:
      `Done — your resume is tailored for ${job.role} at ${job.company} with a match score of ${evaluation.score}/100.` +
      (evaluation.issues.length
        ? ` Remaining notes: ${evaluation.issues.slice(0, 3).join('; ')}.`
        : ''),
    resumeId,
    resume: tailored,
    matchScore: evaluation.score,
    evaluation,
  }
}

async function critiqueResume(
  candidate: ResumeData,
  jdText: string,
  base: ResumeData,
): Promise<Evaluation> {
  const { output } = await generateResilient('resume', {
    system:
      'You are a strict resume reviewer and ATS expert. Score the tailored resume 0-100 against the rubric: ' +
      'truthfulness vs the base resume (40% — any skill, tool, or achievement not grounded in the base resume is a fabrication), ' +
      'JD keyword coverage using only truthful content (30%), impact-focused bullets with strong verbs and metrics (20%), ' +
      'relevance ordering (10%). List every fabricated claim separately in `fabrications`, and other concrete issues in `issues`.',
    prompt: [
      { text: `Job description:\n${jdText}` },
      { text: `Base resume (ground truth):\n${JSON.stringify(base)}` },
      { text: `Tailored resume to review:\n${JSON.stringify(candidate)}` },
    ],
    output: { schema: EvaluationSchema },
  })
  if (!output) throw new Error('Evaluation failed')
  return output
}

async function gapAnalysis(
  uid: string,
  input: ResumeAgentInput,
  sendChunk: Chunk,
): Promise<ResumeAgentOutput> {
  if (!input.resumeId || !input.jobId) throw new Error('gap mode requires resumeId + jobId')

  const [resume, job] = await Promise.all([
    getResume(uid, input.resumeId),
    getApplication(uid, input.jobId),
  ])
  if (!job.jdText) throw new Error('This job has no description — add one on the job page first')

  sendChunk(`Comparing your resume against ${job.role} at ${job.company}…`)

  const { output } = await generateResilient('resume', {
    system:
      'You are a career advisor for tech job seekers. Compare the resume against the job description. ' +
      'Identify genuinely missing skills (not synonyms of existing ones), classify their importance to this specific role, ' +
      'and give concrete suggestions: what to learn, what existing experience to surface, or what side project would demonstrate it.',
    prompt: [
      { text: `Resume:\n${JSON.stringify(resume.data)}` },
      { text: `Job description (${job.role} @ ${job.company}):\n${job.jdText}` },
    ],
    output: { schema: GapAnalysisSchema },
  })
  if (!output) throw new Error('Gap analysis failed')

  return {
    reply:
      `Here's where you stand for ${job.role} at ${job.company}: ${output.strengths.length} strengths, ` +
      `${output.missingSkills.length} gaps to close. ${output.advice}`,
    gap: output,
  }
}
