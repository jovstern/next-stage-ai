import { DndContext, PointerSensor, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { useApplicationMutations } from '../hooks/useApplicationMutations'
import { JOB_STATUSES, JOB_STATUS_LABELS, type JobApplication, type JobStatus } from '../types'
import { JobCard } from './JobCard'

const STATUS_DOT: Record<JobStatus, string> = {
  saved: 'bg-status-saved',
  applied: 'bg-status-applied',
  interview: 'bg-status-interview',
  offer: 'bg-status-offer',
  rejected: 'bg-status-rejected',
}

export function JobBoard({ jobs }: { jobs: JobApplication[] }) {
  const { setStatus } = useApplicationMutations()
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over) return
    const job = jobs.find((j) => j.id === active.id)
    const status = over.id as JobStatus
    if (job && job.status !== status) {
      setStatus.mutate({ id: job.id, status })
    }
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="grid flex-1 auto-cols-[minmax(14rem,1fr)] grid-flow-col gap-3 overflow-x-auto">
        {JOB_STATUSES.map((status) => (
          <BoardColumn
            key={status}
            status={status}
            jobs={jobs.filter((job) => job.status === status)}
          />
        ))}
      </div>
    </DndContext>
  )
}

function BoardColumn({ status, jobs }: { status: JobStatus; jobs: JobApplication[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <div
      ref={setNodeRef}
      className={`flex min-w-0 flex-col rounded-lg border bg-sidebar/60 transition-colors ${
        isOver ? 'border-primary/50 bg-accent/60' : ''
      }`}
    >
      <div className="flex items-center justify-between px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className={`size-2 rounded-full ${STATUS_DOT[status]}`} />
          <span className="text-sm font-medium">{JOB_STATUS_LABELS[status]}</span>
        </div>
        <span className="font-mono text-xs text-muted-foreground">{jobs.length}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-2 pt-0">
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>
    </div>
  )
}
