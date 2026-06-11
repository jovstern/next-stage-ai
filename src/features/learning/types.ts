// Mirrors functions/src/schemas.ts — keep in sync.

export interface LearningResource {
  label: string
  url: string
}

export interface LearningMilestone {
  title: string
  description: string
  resources: LearningResource[]
  estHours: number
  done: boolean
}

export interface LearningPathDoc {
  id: string
  title: string
  overview: string
  jobId: string | null
  milestones: LearningMilestone[]
  createdAt: number
  updatedAt: number
}

export interface LearningAgentRequest {
  jobId?: string
  targetRole?: string
  resumeId?: string
}

export interface LearningAgentResponse {
  reply: string
  pathId: string
}
