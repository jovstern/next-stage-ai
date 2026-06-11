import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { BookOpenCheck, Loader2, Plus, Sparkle, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { JobPickerDialog } from '@/features/resume/components/JobPickerDialog'
import { useResumes } from '@/features/resume/hooks'
import { useDeletePath, useLearningAgent, useLearningPaths } from '../hooks'
import { MilestoneList } from './MilestoneList'

export function LearningPage() {
  const search = useSearch({ from: '/_authed/learn' })
  const navigate = useNavigate({ from: '/learn' })
  const { data: paths, isLoading } = useLearningPaths()
  const { data: resumes } = useResumes()
  const deletePath = useDeletePath()

  const [status, setStatus] = useState<string | null>(null)
  const [jobPickerOpen, setJobPickerOpen] = useState(false)
  const [rolePickerOpen, setRolePickerOpen] = useState(false)
  const [roleDraft, setRoleDraft] = useState('')

  const agent = useLearningAgent(setStatus)
  const baseResumeId = resumes?.find((resume) => resume.kind === 'base')?.id

  const selectedPath = paths?.find((path) => path.id === search.pathId) ?? paths?.[0]

  const generate = (request: { jobId?: string; targetRole?: string }) => {
    setStatus('Starting…')
    agent.mutate(
      { ...request, resumeId: baseResumeId },
      {
        onSuccess: (response) => {
          setStatus(null)
          void navigate({ search: { pathId: response.pathId }, replace: true })
        },
        onError: () => setStatus(null),
      },
    )
  }

  // Entry from job detail: /learn?for=<jobId>
  const autoRan = useRef(false)
  useEffect(() => {
    if (autoRan.current || isLoading || !search.for) return
    autoRan.current = true
    const jobId = search.for
    void navigate({ search: { pathId: search.pathId }, replace: true })
    generate({ jobId })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading])

  const done = selectedPath?.milestones.filter((m) => m.done).length ?? 0
  const total = selectedPath?.milestones.length ?? 0

  return (
    <div className="flex h-full">
      <aside className="flex w-64 shrink-0 flex-col border-r">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h1 className="font-heading text-lg font-semibold tracking-tight">Learning Paths</h1>
        </div>
        <div className="flex flex-col gap-1 overflow-y-auto p-2">
          {(paths ?? []).map((path) => {
            const pathDone = path.milestones.filter((m) => m.done).length
            return (
              <button
                key={path.id}
                onClick={() => void navigate({ search: { pathId: path.id }, replace: true })}
                className={`rounded-md px-3 py-2 text-left text-sm transition-colors ${
                  selectedPath?.id === path.id
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'hover:bg-muted'
                }`}
              >
                <p className="truncate font-medium">{path.title}</p>
                <p className="font-mono text-xs text-muted-foreground">
                  {pathDone}/{path.milestones.length} done
                </p>
              </button>
            )
          })}
        </div>
        <div className="mt-auto space-y-2 border-t p-3">
          <Button className="w-full" size="sm" onClick={() => setJobPickerOpen(true)}>
            <Plus className="size-4" /> From tracked job
          </Button>
          <Button
            variant="outline"
            className="w-full"
            size="sm"
            onClick={() => setRolePickerOpen(true)}
          >
            <Plus className="size-4" /> From target role
          </Button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-6">
        {status ? (
          <div className="flex h-full flex-col items-center justify-center gap-3">
            <Loader2 className="size-6 animate-spin text-primary" />
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sparkle className="size-3.5 text-ai-foreground dark:text-ai" /> {status}
            </p>
          </div>
        ) : selectedPath ? (
          <div className="mx-auto max-w-2xl space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-heading text-2xl font-semibold tracking-tight">
                  {selectedPath.title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{selectedPath.overview}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0 text-muted-foreground hover:text-destructive"
                onClick={() => deletePath.mutate(selectedPath.id)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <Progress value={total ? (done / total) * 100 : 0} className="h-2" />
              <span className="shrink-0 font-mono text-xs text-muted-foreground">
                {done}/{total}
              </span>
            </div>
            <MilestoneList path={selectedPath} />
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            <div className="flex size-12 items-center justify-center rounded-lg border bg-card">
              <BookOpenCheck className="size-6 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <h2 className="font-heading text-xl font-semibold">No learning paths yet</h2>
              <p className="max-w-sm text-sm text-muted-foreground">
                Generate a milestone-based roadmap from a job you're tracking, or for any role
                you're aiming at.
              </p>
            </div>
            <div className="flex gap-3">
              <Button onClick={() => setJobPickerOpen(true)}>
                <Plus className="size-4" /> From tracked job
              </Button>
              <Button variant="outline" onClick={() => setRolePickerOpen(true)}>
                <Plus className="size-4" /> From target role
              </Button>
            </div>
          </div>
        )}
      </main>

      <JobPickerDialog
        open={jobPickerOpen}
        title="Learning path for…"
        onOpenChange={setJobPickerOpen}
        onPick={(jobId) => generate({ jobId })}
      />
      <Dialog open={rolePickerOpen} onOpenChange={setRolePickerOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Learning path for a role</DialogTitle>
            <DialogDescription>
              e.g. "Senior React engineer", "AI engineering", "System design interviews"
            </DialogDescription>
          </DialogHeader>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (!roleDraft.trim()) return
              setRolePickerOpen(false)
              generate({ targetRole: roleDraft.trim() })
              setRoleDraft('')
            }}
          >
            <Input
              value={roleDraft}
              onChange={(e) => setRoleDraft(e.target.value)}
              placeholder="Target role or topic"
              autoFocus
            />
            <Button type="submit" disabled={!roleDraft.trim()}>
              Generate
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
