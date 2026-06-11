export const JOB_STATUSES = ['saved', 'applied', 'interview', 'offer', 'rejected'] as const

export type JobStatus = (typeof JOB_STATUSES)[number]

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  saved: 'Saved',
  applied: 'Applied',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
}

export interface JobApplication {
  id: string
  company: string
  role: string
  status: JobStatus
  url?: string
  location?: string
  salary?: string
  jdText?: string
  notes?: string
  createdAt: number
  updatedAt: number
  statusChangedAt: number
}

export type JobApplicationInput = Omit<
  JobApplication,
  'id' | 'createdAt' | 'updatedAt' | 'statusChangedAt'
>
