import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { StatusBadge } from '@/features/jobs/components/StatusBadge'
import { useApplications } from '@/features/jobs/hooks/useApplications'

interface JobPickerDialogProps {
  open: boolean
  title: string
  onOpenChange: (open: boolean) => void
  onPick: (jobId: string) => void
}

export function JobPickerDialog({ open, title, onOpenChange, onPick }: JobPickerDialogProps) {
  const { data: jobs } = useApplications()
  const withJd = (jobs ?? []).filter((job) => job.jdText)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {withJd.length === 0
              ? 'No tracked jobs have a description yet — paste one on a job page first.'
              : 'Pick a tracked job (only jobs with a description are listed).'}
          </DialogDescription>
        </DialogHeader>
        <ul className="max-h-80 space-y-2 overflow-y-auto">
          {withJd.map((job) => (
            <li key={job.id}>
              <button
                className="flex w-full items-center justify-between rounded-md border p-3 text-left transition-colors hover:border-primary/40"
                onClick={() => {
                  onOpenChange(false)
                  onPick(job.id)
                }}
              >
                <div>
                  <p className="text-sm font-medium">{job.company}</p>
                  <p className="text-sm text-muted-foreground">{job.role}</p>
                </div>
                <StatusBadge status={job.status} />
              </button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
