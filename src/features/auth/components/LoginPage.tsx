import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { signInWithGoogle } from '@/features/auth/api'

export function LoginPage() {
  const [isSigningIn, setIsSigningIn] = useState(false)

  const handleSignIn = async () => {
    setIsSigningIn(true)
    try {
      await signInWithGoogle()
    } catch (error) {
      toast.error('Sign-in failed. Please try again.')
      console.error(error)
      setIsSigningIn(false)
    }
  }

  return (
    <div className="flex h-screen">
      <div className="flex flex-1 items-center justify-center bg-background">
        <div className="w-full max-w-sm space-y-8 px-6">
          <div className="space-y-2">
            <h1 className="font-heading text-3xl font-semibold tracking-tight">
              next<span className="text-primary">-stage-</span>ai
            </h1>
            <p className="text-muted-foreground">
              Track your job search. Tailor your resume. Learn what's next.
            </p>
          </div>
          <Button onClick={handleSignIn} disabled={isSigningIn} className="w-full" size="lg">
            {isSigningIn ? 'Signing in…' : 'Continue with Google'}
          </Button>
        </div>
      </div>
      <div className="hidden flex-1 items-center justify-center border-l bg-sidebar lg:flex">
        <div className="max-w-md space-y-6 px-8">
          <blockquote className="font-heading text-2xl leading-snug">
            "Your next role isn't found — it's tracked, tailored, and earned."
          </blockquote>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li>— Kanban your entire pipeline, from saved to offer</li>
            <li>— AI-tailored resumes scored against every job description</li>
            <li>— Learning paths that close the gaps recruiters notice</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
