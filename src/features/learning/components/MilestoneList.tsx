import { Checkbox } from '@/components/ui/checkbox'
import { ExternalLink } from 'lucide-react'
import type { LearningPathDoc } from '../types'
import { useMilestoneToggle } from '../hooks'

export function MilestoneList({ path }: { path: LearningPathDoc }) {
  const toggle = useMilestoneToggle()

  return (
    <ol className="space-y-3">
      {path.milestones.map((milestone, index) => (
        <li
          key={index}
          className={`rounded-lg border bg-card p-4 transition-opacity ${
            milestone.done ? 'opacity-60' : ''
          }`}
        >
          <div className="flex items-start gap-3">
            <Checkbox
              checked={milestone.done}
              onCheckedChange={() => toggle.mutate({ path, index })}
              className="mt-0.5"
              aria-label={`Mark "${milestone.title}" ${milestone.done ? 'not done' : 'done'}`}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className={`font-medium ${milestone.done ? 'line-through' : ''}`}>
                  {index + 1}. {milestone.title}
                </p>
                <span className="shrink-0 font-mono text-xs text-muted-foreground">
                  ~{milestone.estHours}h
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{milestone.description}</p>
              {milestone.resources.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {milestone.resources.map((resource) => (
                    <a
                      key={resource.url}
                      href={resource.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                    >
                      {resource.label} <ExternalLink className="size-3" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}
