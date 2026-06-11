import { z } from 'genkit'

// NOTE: mirrored on the client in src/features/resume/types.ts — keep in sync.

export const ResumeDataSchema = z.object({
  fullName: z.string(),
  headline: z.string().describe('Professional title, e.g. "Senior Frontend Engineer"'),
  email: z.string(),
  phone: z.string(),
  location: z.string(),
  links: z.array(z.object({ label: z.string(), url: z.string() })),
  summary: z.string().describe('2-3 sentence professional summary'),
  skills: z.array(z.string()),
  experience: z.array(
    z.object({
      company: z.string(),
      role: z.string(),
      location: z.string(),
      startDate: z.string().describe('e.g. "Jan 2022"'),
      endDate: z.string().describe('e.g. "Present" or "Dec 2024"'),
      bullets: z.array(z.string()).describe('Impact-focused achievement bullets'),
    }),
  ),
  education: z.array(
    z.object({
      institution: z.string(),
      degree: z.string(),
      years: z.string().describe('e.g. "2016–2020"'),
    }),
  ),
  projects: z.array(
    z.object({
      name: z.string(),
      description: z.string(),
      technologies: z.array(z.string()),
    }),
  ),
})
export type ResumeData = z.infer<typeof ResumeDataSchema>

export const GapAnalysisSchema = z.object({
  missingSkills: z.array(
    z.object({
      skill: z.string(),
      importance: z.enum(['critical', 'important', 'nice-to-have']),
      suggestion: z.string().describe('Concrete way to acquire or demonstrate this skill'),
    }),
  ),
  strengths: z.array(z.string()).describe('Existing resume strengths for this job'),
  advice: z.string().describe('Overall advice paragraph for the candidate'),
})
export type GapAnalysis = z.infer<typeof GapAnalysisSchema>

export const EvaluationSchema = z.object({
  score: z.number().min(0).max(100),
  issues: z.array(z.string()),
  fabrications: z
    .array(z.string())
    .describe('Claims in the tailored resume with no basis in the base resume'),
})
export type Evaluation = z.infer<typeof EvaluationSchema>

export const ResumeAgentInputSchema = z.object({
  mode: z.enum(['parse', 'build', 'tailor', 'gap']),
  // nullish (not optional): httpsCallable serializes undefined as null
  resumeId: z.string().nullish(),
  threadId: z.string().nullish(),
  message: z.string().nullish().describe('User chat message (build mode)'),
  file: z
    .object({ base64: z.string(), mimeType: z.string() })
    .nullish()
    .describe('Uploaded resume file (parse mode)'),
  rawText: z.string().nullish().describe('Pasted resume text (parse mode)'),
  jobId: z.string().nullish().describe('Tracked application id (tailor/gap modes)'),
})
export type ResumeAgentInput = z.infer<typeof ResumeAgentInputSchema>

export const LearningMilestoneSchema = z.object({
  title: z.string(),
  description: z.string().describe('What to learn and why it matters for the goal'),
  resources: z.array(
    z.object({
      label: z.string(),
      url: z.string().describe('Real, well-known resource URL (official docs, freeCodeCamp, MDN…)'),
    }),
  ),
  estHours: z.number().describe('Realistic estimated hours'),
})

export const LearningPathSchema = z.object({
  title: z.string().describe('Short path title, e.g. "GraphQL for Senior Frontend roles"'),
  overview: z.string().describe('2-3 sentences: where the learner stands and where this path takes them'),
  milestones: z.array(LearningMilestoneSchema).min(3).max(8).describe('Ordered from foundational to advanced'),
})
export type LearningPath = z.infer<typeof LearningPathSchema>

export const LearningAgentInputSchema = z.object({
  // nullish: httpsCallable serializes undefined as null
  jobId: z.string().nullish().describe('Build path from a tracked job description'),
  targetRole: z.string().nullish().describe('Or build path from a free-form role/topic'),
  resumeId: z.string().nullish().describe('Base resume to personalize against (skip what they know)'),
})
export type LearningAgentInput = z.infer<typeof LearningAgentInputSchema>

export const LearningAgentOutputSchema = z.object({
  reply: z.string(),
  pathId: z.string(),
  path: LearningPathSchema,
})
export type LearningAgentOutput = z.infer<typeof LearningAgentOutputSchema>

export const GuideAgentInputSchema = z.object({
  message: z.string(),
  route: z.string().describe('Current app route, e.g. /jobs'),
  history: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string() }))
    .nullish(),
})
export type GuideAgentInput = z.infer<typeof GuideAgentInputSchema>

export const GuideAgentOutputSchema = z.object({
  reply: z.string(),
})
export type GuideAgentOutput = z.infer<typeof GuideAgentOutputSchema>

export const ResumeAgentOutputSchema = z.object({
  reply: z.string(),
  resumeId: z.string().optional(),
  resume: ResumeDataSchema.optional(),
  matchScore: z.number().optional(),
  evaluation: EvaluationSchema.optional(),
  gap: GapAnalysisSchema.optional(),
})
export type ResumeAgentOutput = z.infer<typeof ResumeAgentOutputSchema>
