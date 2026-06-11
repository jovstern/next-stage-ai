import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { JOB_STATUS_LABELS, type JobApplication, type JobStatus } from '@/features/jobs/types'

const FUNNEL_STAGES: JobStatus[] = ['saved', 'applied', 'interview', 'offer']

const BAR_CLASSES: Record<JobStatus, string> = {
  saved: 'bg-status-saved',
  applied: 'bg-status-applied',
  interview: 'bg-status-interview',
  offer: 'bg-status-offer',
  rejected: 'bg-status-rejected',
}

export function FunnelChart({ jobs }: { jobs: JobApplication[] }) {
  // Cumulative funnel: a job at "interview" has passed "saved" and "applied"
  const reached = (stage: JobStatus) => {
    const stageIndex = FUNNEL_STAGES.indexOf(stage)
    return jobs.filter((job) => {
      if (job.status === 'rejected') return stageIndex === 0
      return FUNNEL_STAGES.indexOf(job.status) >= stageIndex
    }).length
  }

  const max = Math.max(reached('saved'), 1)

  return (
    <Card className="shadow-none">
      <CardHeader>
        <CardTitle className="text-base">Pipeline funnel</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {FUNNEL_STAGES.map((stage) => {
          const count = reached(stage)
          return (
            <div key={stage} className="flex items-center gap-3">
              <span className="w-20 shrink-0 text-sm text-muted-foreground">
                {JOB_STATUS_LABELS[stage]}
              </span>
              <div className="h-5 flex-1 overflow-hidden rounded-sm bg-muted">
                <div
                  className={`h-full rounded-sm ${BAR_CLASSES[stage]} transition-all`}
                  style={{ width: `${(count / max) * 100}%`, opacity: 0.85 }}
                />
              </div>
              <span className="w-6 shrink-0 text-right font-mono text-xs">{count}</span>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
