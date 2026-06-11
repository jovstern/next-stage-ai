import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useTheme } from '@/components/layout/ThemeProvider'
import { useAuth } from '@/features/auth/context'
import { useProfile, useProfileMutation } from '@/features/profile/hooks'

export const Route = createFileRoute('/_authed/settings')({
  component: SettingsPage,
})

function SettingsPage() {
  const { user } = useAuth()
  const { theme, setTheme } = useTheme()
  const { data: profile } = useProfile()
  const profileMutation = useProfileMutation()
  const [targetRole, setTargetRole] = useState<string | null>(null)

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <h1 className="font-heading text-2xl font-semibold tracking-tight">Settings</h1>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Profile</CardTitle>
          <CardDescription>Used by the AI agents to personalize advice.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field>
            <FieldLabel>Signed in as</FieldLabel>
            <p className="text-sm text-muted-foreground">
              {user?.displayName} · {user?.email}
            </p>
          </Field>
          <Field>
            <FieldLabel htmlFor="targetRole">Target role</FieldLabel>
            <div className="flex gap-2">
              <Input
                id="targetRole"
                value={targetRole ?? profile?.targetRole ?? ''}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Senior Frontend Engineer"
              />
              <Button
                disabled={targetRole === null || targetRole === profile?.targetRole}
                onClick={() => {
                  profileMutation.mutate(
                    { targetRole: targetRole ?? '' },
                    { onSuccess: () => toast.success('Target role saved') },
                  )
                  setTargetRole(null)
                }}
              >
                Save
              </Button>
            </div>
          </Field>
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
        </CardHeader>
        <CardContent>
          <Field>
            <FieldLabel htmlFor="theme">Theme</FieldLabel>
            <Select value={theme} onValueChange={(value) => setTheme(value as typeof theme)}>
              <SelectTrigger id="theme" className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="system">System</SelectItem>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="dark">Dark</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </CardContent>
      </Card>
    </div>
  )
}
