import { Link } from '@tanstack/react-router'
import { formatDistanceToNow, subDays } from 'date-fns'
import { AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/features/jobs/components/StatusBadge'
import type { JobApplication } from '@/features/jobs/types'

const STALE_DAYS = 7

export function NeedsAttention({ jobs }: { jobs: JobApplication[] }) {
  const stale = jobs
    .filter(
      (job) =>
        ['applied', 'interview'].includes(job.status) &&
        job.statusChangedAt < subDays(new Date(), STALE_DAYS).getTime(),
    )
    .sort((a, b) => a.statusChangedAt - b.statusChangedAt)
    .slice(0, 5)

  return (
    <Card className="shadow-none">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <AlertCircle className="size-4 text-status-interview" /> Needs attention
        </CardTitle>
      </CardHeader>
      <CardContent>
        {stale.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nothing stale — every active application has recent activity.
          </p>
        ) : (
          <ul className="space-y-2">
            {stale.map((job) => (
              <li key={job.id}>
                <Link
                  to="/jobs/$jobId"
                  params={{ jobId: job.id }}
                  className="flex items-center justify-between rounded-md border p-2.5 transition-colors hover:border-primary/40"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {job.company} · {job.role}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      No activity {formatDistanceToNow(job.statusChangedAt, { addSuffix: true })}
                    </p>
                  </div>
                  <StatusBadge status={job.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
