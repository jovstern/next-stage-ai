import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useApplicationMutations } from '../hooks/useApplicationMutations'
import { JobForm } from './JobFormFields'

export function AddJobDialog() {
  const [open, setOpen] = useState(false)
  const { add } = useApplicationMutations()

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="size-4" /> Add job
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Track a new job</DialogTitle>
          <DialogDescription>
            Paste the job description so the AI agents can work with it later.
          </DialogDescription>
        </DialogHeader>
        <JobForm
          submitLabel="Add to tracker"
          onSubmit={async (values) => {
            await add.mutateAsync(values)
            setOpen(false)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
