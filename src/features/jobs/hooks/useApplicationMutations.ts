import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuth } from '@/features/auth/context'
import {
  addApplication,
  deleteApplication,
  updateApplication,
  updateApplicationStatus,
} from '../api/applications'
import type { JobApplicationInput, JobStatus } from '../types'

export function useApplicationMutations() {
  const { user } = useAuth()
  const uid = user?.uid

  const requireUid = () => {
    if (!uid) throw new Error('Not signed in')
    return uid
  }

  const add = useMutation({
    mutationFn: (input: JobApplicationInput) => addApplication(requireUid(), input),
    onSuccess: () => toast.success('Job added to tracker'),
    onError: () => toast.error('Failed to add job'),
  })

  const update = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<JobApplicationInput> }) =>
      updateApplication(requireUid(), id, updates),
    onSuccess: () => toast.success('Job updated'),
    onError: () => toast.error('Failed to update job'),
  })

  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: JobStatus }) =>
      updateApplicationStatus(requireUid(), id, status),
    onError: () => toast.error('Failed to move job'),
  })

  const remove = useMutation({
    mutationFn: (id: string) => deleteApplication(requireUid(), id),
    onSuccess: () => toast.success('Job removed'),
    onError: () => toast.error('Failed to remove job'),
  })

  return { add, update, setStatus, remove }
}
