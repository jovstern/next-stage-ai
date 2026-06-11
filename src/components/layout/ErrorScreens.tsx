import { Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { AlertTriangle, Compass, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function RouteErrorScreen({ error, reset }: ErrorComponentProps) {
  const router = useRouter()

  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 bg-background text-center">
      <div className="flex size-12 items-center justify-center rounded-lg border bg-card">
        <AlertTriangle className="size-6 text-destructive" />
      </div>
      <div className="space-y-1">
        <h1 className="font-heading text-xl font-semibold">Something broke</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          {error instanceof Error ? error.message : 'An unexpected error occurred.'}
        </p>
      </div>
      <Button
        variant="outline"
        onClick={() => {
          reset()
          void router.invalidate()
        }}
      >
        <RotateCcw className="size-4" /> Try again
      </Button>
    </div>
  )
}

export function NotFoundScreen() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 bg-background text-center">
      <div className="flex size-12 items-center justify-center rounded-lg border bg-card">
        <Compass className="size-6 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <h1 className="font-heading text-xl font-semibold">Page not found</h1>
        <p className="text-sm text-muted-foreground">This page doesn't exist.</p>
      </div>
      <Button variant="outline" asChild>
        <Link to="/">Back to dashboard</Link>
      </Button>
    </div>
  )
}
