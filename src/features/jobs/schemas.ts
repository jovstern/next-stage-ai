import { z } from 'zod'
import { JOB_STATUSES } from './types'

export const jobFormSchema = z.object({
  company: z.string().min(1, 'Company is required'),
  role: z.string().min(1, 'Role is required'),
  status: z.enum(JOB_STATUSES),
  url: z.union([z.url('Must be a valid URL'), z.literal('')]),
  location: z.string(),
  salary: z.string(),
  jdText: z.string(),
  notes: z.string(),
})

export type JobFormValues = z.infer<typeof jobFormSchema>
