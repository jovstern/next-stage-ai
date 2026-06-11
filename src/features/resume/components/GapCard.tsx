import { BookOpenCheck, CheckCircle2, CircleAlert } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { GapAnalysis, GapSkill } from '../types'

const IMPORTANCE_STYLES: Record<GapSkill['importance'], string> = {
  critical: 'bg-status-rejected/15 text-status-rejected border-status-rejected/30',
  important: 'bg-status-interview/15 text-status-interview border-status-interview/30',
  'nice-to-have': 'bg-status-saved/15 text-status-saved border-status-saved/30',
}

export function GapCard({ gap }: { gap: GapAnalysis }) {
  return (
    <Card className="border-ai/40 shadow-none">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <BookOpenCheck className="size-4 text-ai-foreground dark:text-ai" /> Gap analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {gap.strengths.length > 0 && (
          <div>
            <p className="mb-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Strengths
            </p>
            <ul className="space-y-1">
              {gap.strengths.map((strength, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  {strength}
                </li>
              ))}
            </ul>
          </div>
        )}
        {gap.missingSkills.length > 0 && (
          <div>
            <p className="mb-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Gaps to close
            </p>
            <ul className="space-y-2">
              {gap.missingSkills.map((item, i) => (
                <li key={i} className="rounded-md border p-2.5">
                  <div className="flex items-center gap-2">
                    <CircleAlert className="size-3.5 text-muted-foreground" />
                    <span className="text-sm font-medium">{item.skill}</span>
                    <Badge variant="outline" className={IMPORTANCE_STYLES[item.importance]}>
                      {item.importance}
                    </Badge>
                  </div>
                  <p className="mt-1 pl-5.5 text-sm text-muted-foreground">{item.suggestion}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="border-t pt-3 text-sm text-muted-foreground">{gap.advice}</p>
      </CardContent>
    </Card>
  )
}
