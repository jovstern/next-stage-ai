import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { ResumeStudio } from '@/features/resume/components/ResumeStudio'

export const Route = createFileRoute('/_authed/resume')({
  validateSearch: z.object({
    resumeId: z.string().optional(),
    tailor: z.string().optional(),
    gapFor: z.string().optional(),
  }),
  component: ResumeStudio,
})
