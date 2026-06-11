import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { subDays } from 'date-fns'
import { ArrowRight, Loader2, Sparkle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { callGuideAgent } from '@/features/guide/api'
import type { JobApplication } from '@/features/jobs/types'
import { useResumes } from '@/features/resume/hooks'

interface Suggestion {
  text: string
  to: string
  cta: string
}

function heuristicSuggestion(jobs: JobApplication[], hasResume: boolean): Suggestion {
  if (jobs.length === 0) {
    return { text: 'Start by tracking your first job — every AI feature builds on it.', to: '/jobs', cta: 'Add a job' }
  }
  if (!hasResume) {
    return { text: 'Build or upload your base resume so the agents can tailor it to your tracked jobs.', to: '/resume', cta: 'Open Resume Studio' }
  }
  const stale = jobs.filter(
    (job) =>
      ['applied', 'interview'].includes(job.status) &&
      job.statusChangedAt < subDays(new Date(), 7).getTime(),
  )
  if (stale.length > 0) {
    return {
      text: `${stale.length} application${stale.length > 1 ? 's have' : ' has'} gone quiet for over a week — a short follow-up note keeps you on the radar.`,
      to: '/jobs',
      cta: 'Review them',
    }
  }
  const savedWithJd = jobs.filter((job) => job.status === 'saved' && job.jdText)
  if (savedWithJd.length > 0) {
    return {
      text: `You have ${savedWithJd.length} saved job${savedWithJd.length > 1 ? 's' : ''} with a description — tailor your resume and apply while they're fresh.`,
      to: '/resume',
      cta: 'Tailor resume',
    }
  }
  return { text: 'Pipeline looks healthy. Keep momentum: add new roles or push a learning path milestone.', to: '/learn', cta: 'Open Learning Paths' }
}

export function NextActionCard({ jobs }: { jobs: JobApplication[] }) {
  const { data: resumes } = useResumes()
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null)

  const ask = useMutation({
    mutationFn: () =>
      callGuideAgent({
        message:
          'Given my current state, what is the single highest-impact next action for my job search? Answer in 1-2 specific sentences.',
        route: '/',
      }),
    onSuccess: (response) => setAiSuggestion(response.reply),
  })

  const suggestion = heuristicSuggestion(jobs, !!resumes?.length)

  return (
    <Card className="border-ai/40 shadow-none">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkle className="size-4 text-ai-foreground dark:text-ai" /> Next move
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm">{aiSuggestion ?? suggestion.text}</p>
        <div className="flex items-center gap-2">
          {!aiSuggestion && (
            <Button size="sm" variant="outline" asChild>
              <Link to={suggestion.to}>
                {suggestion.cta} <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            className="text-muted-foreground"
            disabled={ask.isPending}
            onClick={() => ask.mutate()}
          >
            {ask.isPending ? (
              <>
                <Loader2 className="size-3.5 animate-spin" /> Asking…
              </>
            ) : aiSuggestion ? (
              'Ask again'
            ) : (
              'Ask the AI guide'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
