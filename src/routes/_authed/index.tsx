import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { FunnelChart } from '@/features/dashboard/components/FunnelChart'
import { KpiCards } from '@/features/dashboard/components/KpiCards'
import { NeedsAttention } from '@/features/dashboard/components/NeedsAttention'
import { NextActionCard } from '@/features/dashboard/components/NextActionCard'
import { OnboardingChecklist } from '@/features/dashboard/components/OnboardingChecklist'
import { useApplications } from '@/features/jobs/hooks/useApplications'
import { useAuth } from '@/features/auth/context'

export const Route = createFileRoute('/_authed/')({
  component: DashboardPage,
})

function DashboardPage() {
  const { user } = useAuth()
  const { data: jobs, isLoading } = useApplications()
  const firstName = user?.displayName?.split(' ')[0]

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            {firstName ? `Welcome back, ${firstName}` : 'Welcome back'}
          </h1>
          <p className="text-muted-foreground">Here's where your search stands.</p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/jobs" search={{ view: 'board' }}>
            Open tracker <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
      {isLoading || !jobs ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
          <Skeleton className="h-48" />
        </div>
      ) : (
        <>
          <OnboardingChecklist jobs={jobs} />
          <KpiCards jobs={jobs} />
          <div className="grid gap-6 lg:grid-cols-2">
            <NextActionCard jobs={jobs} />
            <FunnelChart jobs={jobs} />
          </div>
          <NeedsAttention jobs={jobs} />
        </>
      )}
    </div>
  )
}
