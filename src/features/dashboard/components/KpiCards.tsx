import { isAfter, subDays } from 'date-fns'
import { Briefcase, CalendarClock, Percent, Send } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import type { JobApplication } from '@/features/jobs/types'

interface Kpi {
  label: string
  value: string
  icon: typeof Briefcase
  hint: string
}

export function computeKpis(jobs: JobApplication[]): Kpi[] {
  const active = jobs.filter((j) => j.status !== 'rejected' && j.status !== 'offer')
  const applied = jobs.filter((j) => j.status !== 'saved')
  const interviews = jobs.filter((j) => j.status === 'interview')
  const recentInterviews = interviews.filter((j) =>
    isAfter(j.statusChangedAt, subDays(new Date(), 7)),
  )
  const advanced = jobs.filter((j) => ['interview', 'offer'].includes(j.status))
  const responseRate = applied.length
    ? Math.round((advanced.length / applied.length) * 100)
    : 0

  return [
    {
      label: 'Active applications',
      value: String(active.length),
      icon: Briefcase,
      hint: 'in your pipeline',
    },
    {
      label: 'Applied',
      value: String(applied.length),
      icon: Send,
      hint: 'total submitted',
    },
    {
      label: 'Interviews',
      value: String(interviews.length),
      icon: CalendarClock,
      hint: `${recentInterviews.length} new this week`,
    },
    {
      label: 'Response rate',
      value: `${responseRate}%`,
      icon: Percent,
      hint: 'applied → interview+',
    },
  ]
}

export function KpiCards({ jobs }: { jobs: JobApplication[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {computeKpis(jobs).map(({ label, value, icon: Icon, hint }) => (
        <Card key={label} className="gap-2 p-4 shadow-none">
          <CardContent className="space-y-1 p-0">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{label}</span>
              <Icon className="size-4 text-muted-foreground" />
            </div>
            <div className="font-heading text-2xl font-semibold">{value}</div>
            <p className="text-xs text-muted-foreground">{hint}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
