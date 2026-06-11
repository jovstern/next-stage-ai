import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { LearningPage } from '@/features/learning/components/LearningPage'

export const Route = createFileRoute('/_authed/learn')({
  validateSearch: z.object({
    pathId: z.string().optional(),
    for: z.string().optional(),
  }),
  component: LearningPage,
})
