// Mirrors functions/src/schemas.ts — keep in sync.

export interface ResumeLink {
  label: string
  url: string
}

export interface ResumeExperience {
  company: string
  role: string
  location: string
  startDate: string
  endDate: string
  bullets: string[]
}

export interface ResumeEducation {
  institution: string
  degree: string
  years: string
}

export interface ResumeProject {
  name: string
  description: string
  technologies: string[]
}

export interface ResumeData {
  fullName: string
  headline: string
  email: string
  phone: string
  location: string
  links: ResumeLink[]
  summary: string
  skills: string[]
  experience: ResumeExperience[]
  education: ResumeEducation[]
  projects: ResumeProject[]
}

export interface Evaluation {
  score: number
  issues: string[]
}

export interface GapSkill {
  skill: string
  importance: 'critical' | 'important' | 'nice-to-have'
  suggestion: string
}

export interface GapAnalysis {
  missingSkills: GapSkill[]
  strengths: string[]
  advice: string
}

export interface ResumeDoc {
  id: string
  kind: 'base' | 'tailored'
  title: string
  data: ResumeData
  linkedAppId?: string
  matchScore?: number
  evaluation?: Evaluation
  createdAt: number
  updatedAt: number
}

export type ResumeAgentMode = 'parse' | 'build' | 'tailor' | 'gap'

export interface ResumeAgentRequest {
  mode: ResumeAgentMode
  resumeId?: string
  threadId?: string
  message?: string
  file?: { base64: string; mimeType: string }
  rawText?: string
  jobId?: string
}

export interface ResumeAgentResponse {
  reply: string
  resumeId?: string
  resume?: ResumeData
  matchScore?: number
  evaluation?: Evaluation
  gap?: GapAnalysis
}
