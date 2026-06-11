import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { Link } from '@tanstack/react-router'
import { formatDistanceToNow } from 'date-fns'
import { Building2, MapPin } from 'lucide-react'
import { Card } from '@/components/ui/card'
import type { JobApplication } from '../types'

export function JobCard({ job }: { job: JobApplication }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: job.id,
  })

  return (
    <Card
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{ transform: CSS.Translate.toString(transform) }}
      className={`w-full min-w-0 cursor-grab gap-2 overflow-hidden p-3 shadow-none transition-shadow hover:border-primary/40 ${
        isDragging ? 'z-10 opacity-80 shadow-md' : ''
      }`}
    >
      <Link
        to="/jobs/$jobId"
        params={{ jobId: job.id }}
        className="min-w-0 space-y-1.5"
        onClick={(e) => isDragging && e.preventDefault()}
      >
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted">
            <Building2 className="size-3.5 text-muted-foreground" />
          </div>
          <span className="truncate text-sm font-medium">{job.company}</span>
        </div>
        <p className="truncate text-sm text-muted-foreground">{job.role}</p>
        <div className="flex min-w-0 items-center justify-between gap-2 font-mono text-xs text-muted-foreground">
          {job.location ? (
            <span className="flex min-w-0 items-center gap-1">
              <MapPin className="size-3 shrink-0" />
              <span className="truncate">{job.location}</span>
            </span>
          ) : (
            <span />
          )}
          <span className="shrink-0">
            {formatDistanceToNow(job.statusChangedAt, { addSuffix: true })}
          </span>
        </div>
      </Link>
    </Card>
  )
}
