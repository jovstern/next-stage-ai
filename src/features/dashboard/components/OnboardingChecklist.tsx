import { Link } from '@tanstack/react-router'
import { CheckCircle2, Circle, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { JobApplication } from '@/features/jobs/types'
import { useProfile, useProfileMutation } from '@/features/profile/hooks'
import { useResumes } from '@/features/resume/hooks'

interface Step {
  label: string
  done: boolean
  to: string
}

export function OnboardingChecklist({ jobs }: { jobs: JobApplication[] }) {
  const { data: profile } = useProfile()
  const { data: resumes } = useResumes()
  const profileMutation = useProfileMutation()

  if (!profile || profile.onboardingDismissed) return null

  const steps: Step[] = [
    { label: 'Add your first job to the tracker', done: jobs.length > 0, to: '/jobs' },
    { label: 'Set your target role', done: !!profile.targetRole, to: '/settings' },
    { label: 'Build your base resume', done: !!resumes?.length, to: '/resume' },
  ]

  if (steps.every((step) => step.done)) return null

  return (
    <Card className="border-primary/30 bg-accent/40 shadow-none">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Get set up</CardTitle>
        <Button
          variant="ghost"
          size="icon"
          className="size-7"
          onClick={() => profileMutation.mutate({ onboardingDismissed: true })}
        >
          <X className="size-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {steps.map((step) => (
            <li key={step.label}>
              <Link
                to={step.to}
                className={`flex items-center gap-2 text-sm ${
                  step.done ? 'text-muted-foreground line-through' : 'hover:text-primary'
                }`}
              >
                {step.done ? (
                  <CheckCircle2 className="size-4 text-primary" />
                ) : (
                  <Circle className="size-4 text-muted-foreground" />
                )}
                {step.label}
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
