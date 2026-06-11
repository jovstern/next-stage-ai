import { Badge } from '@/components/ui/badge'
import { JOB_STATUS_LABELS, type JobStatus } from '../types'

const STATUS_CLASSES: Record<JobStatus, string> = {
  saved: 'bg-status-saved/15 text-status-saved border-status-saved/30',
  applied: 'bg-status-applied/15 text-status-applied border-status-applied/30',
  interview: 'bg-status-interview/15 text-status-interview border-status-interview/30',
  offer: 'bg-status-offer/15 text-status-offer border-status-offer/30',
  rejected: 'bg-status-rejected/15 text-status-rejected border-status-rejected/30',
}

export function StatusBadge({ status }: { status: JobStatus }) {
  return (
    <Badge variant="outline" className={STATUS_CLASSES[status]}>
      {JOB_STATUS_LABELS[status]}
    </Badge>
  )
}
