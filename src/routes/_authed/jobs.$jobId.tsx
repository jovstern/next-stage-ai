import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { format } from 'date-fns'
import { ArrowLeft, BookOpenCheck, ExternalLink, FileText, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { StatusBadge } from '@/features/jobs/components/StatusBadge'
import { useApplication } from '@/features/jobs/hooks/useApplications'
import { useApplicationMutations } from '@/features/jobs/hooks/useApplicationMutations'
import { JOB_STATUSES, JOB_STATUS_LABELS, type JobStatus } from '@/features/jobs/types'

export const Route = createFileRoute('/_authed/jobs/$jobId')({
  component: JobDetailPage,
})

function JobDetailPage() {
  const { jobId } = Route.useParams()
  const { data: job, isLoading } = useApplication(jobId)
  const { setStatus, update, remove } = useApplicationMutations()
  const navigate = useNavigate()
  const [notes, setNotes] = useState<string | null>(null)

  if (isLoading) return null
  if (!job) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3">
        <p className="text-muted-foreground">This job is no longer in your tracker.</p>
        <Button variant="outline" asChild>
          <Link to="/jobs" search={{ view: 'board' }}>
            <ArrowLeft className="size-4" /> Back to tracker
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/jobs" search={{ view: 'board' }}>
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="font-heading text-2xl font-semibold tracking-tight">{job.role}</h1>
            <StatusBadge status={job.status} />
          </div>
          <p className="text-muted-foreground">
            {job.company}
            {job.location ? ` · ${job.location}` : ''}
            {job.salary ? ` · ${job.salary}` : ''}
          </p>
        </div>
        <Select
          value={job.status}
          onValueChange={(status) => setStatus.mutate({ id: job.id, status: status as JobStatus })}
        >
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {JOB_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {JOB_STATUS_LABELS[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" asChild disabled={!job.jdText}>
          <Link to="/resume" search={{ tailor: job.id }}>
            <FileText className="size-4" /> Tailor resume
          </Link>
        </Button>
        <Button variant="outline" asChild disabled={!job.jdText}>
          <Link to="/resume" search={{ gapFor: job.id }}>
            <Search className="size-4" /> What am I missing?
          </Link>
        </Button>
        <Button variant="outline" asChild disabled={!job.jdText}>
          <Link to="/learn" search={{ for: job.id }}>
            <BookOpenCheck className="size-4" /> Learn for this job
          </Link>
        </Button>
        {job.url && (
          <Button variant="ghost" asChild>
            <a href={job.url} target="_blank" rel="noreferrer">
              <ExternalLink className="size-4" /> Job post
            </a>
          </Button>
        )}
      </div>

      {job.jdText && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Job description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">{job.jdText}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            value={notes ?? job.notes ?? ''}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Interview prep, contacts, follow-up dates…"
            rows={4}
          />
          {notes !== null && notes !== (job.notes ?? '') && (
            <Button
              size="sm"
              onClick={() => {
                update.mutate({ id: job.id, updates: { notes } })
                setNotes(null)
              }}
            >
              Save notes
            </Button>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between border-t pt-4">
        <p className="font-mono text-xs text-muted-foreground">
          Added {format(job.createdAt, 'MMM d, yyyy')} · Last activity{' '}
          {format(job.statusChangedAt, 'MMM d, yyyy')}
        </p>
        <Button
          variant="ghost"
          size="sm"
          className="text-destructive hover:text-destructive"
          onClick={() => {
            remove.mutate(job.id)
            void navigate({ to: '/jobs', search: { view: 'board' } })
          }}
        >
          <Trash2 className="size-4" /> Remove
        </Button>
      </div>
    </div>
  )
}
