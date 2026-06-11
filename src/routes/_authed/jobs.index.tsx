import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { KanbanSquare, Table2 } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AddJobDialog } from '@/features/jobs/components/AddJobDialog'
import { JobBoard } from '@/features/jobs/components/JobBoard'
import { JobTable } from '@/features/jobs/components/JobTable'
import { JobsEmptyState } from '@/features/jobs/components/JobsEmptyState'
import { useApplications } from '@/features/jobs/hooks/useApplications'

export const Route = createFileRoute('/_authed/jobs/')({
  validateSearch: z.object({
    view: z.enum(['board', 'table']).default('board'),
  }),
  component: JobsPage,
})

function JobsPage() {
  const { view } = Route.useSearch()
  const navigate = Route.useNavigate()
  const { data: jobs, isLoading } = useApplications()

  return (
    <div className="relative flex h-full flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">Job Tracker</h1>
        <div className="flex items-center gap-3">
          <Tabs
            value={view}
            onValueChange={(value) =>
              void navigate({ search: { view: value as 'board' | 'table' } })
            }
          >
            <TabsList>
              <TabsTrigger value="board">
                <KanbanSquare className="size-4" /> Board
              </TabsTrigger>
              <TabsTrigger value="table">
                <Table2 className="size-4" /> Table
              </TabsTrigger>
            </TabsList>
          </Tabs>
          {jobs && jobs.length > 0 && <AddJobDialog />}
        </div>
      </div>
      {isLoading || !jobs ? (
        <div className="grid flex-1 auto-cols-fr grid-flow-col gap-3">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="min-w-56" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <JobsEmptyState />
      ) : view === 'board' ? (
        <JobBoard jobs={jobs} />
      ) : (
        <JobTable jobs={jobs} />
      )}
    </div>
  )
}
