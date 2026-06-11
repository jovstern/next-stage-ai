import { JOB_STATUSES, JOB_STATUS_LABELS } from '../types'
import { AddJobDialog } from './AddJobDialog'

const GHOST_CARDS: Partial<Record<(typeof JOB_STATUSES)[number], { company: string; role: string }>> = {
  saved: { company: 'Acme Inc.', role: 'Frontend Engineer' },
  applied: { company: 'Globex', role: 'Full-Stack Developer' },
  interview: { company: 'Initech', role: 'React Engineer' },
}

export function JobsEmptyState() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="grid flex-1 auto-cols-[minmax(14rem,1fr)] grid-flow-col gap-3 opacity-60">
        {JOB_STATUSES.map((status) => {
          const ghost = GHOST_CARDS[status]
          return (
            <div key={status} className="flex min-w-0 flex-col rounded-lg border border-dashed bg-sidebar/40">
              <div className="px-3 py-2.5 text-sm font-medium text-muted-foreground">
                {JOB_STATUS_LABELS[status]}
              </div>
              {ghost && (
                <div className="mx-2 space-y-1 rounded-md border border-dashed bg-card/50 p-3">
                  <p className="text-sm font-medium text-muted-foreground/70">{ghost.company}</p>
                  <p className="text-xs text-muted-foreground/50">{ghost.role}</p>
                </div>
              )}
            </div>
          )
        })}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
        <div className="space-y-1 text-center">
          <h2 className="font-heading text-xl font-semibold">Your pipeline starts here</h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            Track every application from saved to offer. Add a job description and the AI agents
            can tailor your resume to it.
          </p>
        </div>
        <AddJobDialog />
      </div>
    </div>
  )
}
