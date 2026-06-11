import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuth } from '@/features/auth/context'
import {
  callLearningAgent,
  deleteLearningPath,
  learningPathsKey,
  subscribeToLearningPaths,
  updateMilestones,
} from './api'
import type { LearningAgentRequest, LearningPathDoc } from './types'

export function useLearningPaths() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const uid = user?.uid

  useEffect(() => {
    if (!uid) return
    return subscribeToLearningPaths(
      uid,
      (paths) => queryClient.setQueryData(learningPathsKey(uid), paths),
      (error) => console.error('learning paths subscription failed', error),
    )
  }, [uid, queryClient])

  return useQuery<LearningPathDoc[]>({
    queryKey: learningPathsKey(uid ?? 'anonymous'),
    queryFn: () => new Promise<LearningPathDoc[]>(() => {}), // data arrives via subscription
    staleTime: Infinity,
    enabled: !!uid,
  })
}

export function useLearningAgent(onChunk: (text: string) => void) {
  return useMutation({
    mutationFn: (request: LearningAgentRequest) => callLearningAgent(request, onChunk),
    onError: (error: Error) => toast.error(error.message),
  })
}

export function useMilestoneToggle() {
  const { user } = useAuth()

  return useMutation({
    mutationFn: ({ path, index }: { path: LearningPathDoc; index: number }) => {
      if (!user) throw new Error('Not signed in')
      const milestones = path.milestones.map((m, i) =>
        i === index ? { ...m, done: !m.done } : m,
      )
      return updateMilestones(user.uid, path.id, milestones)
    },
    onError: () => toast.error('Failed to update milestone'),
  })
}

export function useDeletePath() {
  const { user } = useAuth()

  return useMutation({
    mutationFn: (pathId: string) => {
      if (!user) throw new Error('Not signed in')
      return deleteLearningPath(user.uid, pathId)
    },
    onSuccess: () => toast.success('Path removed'),
    onError: () => toast.error('Failed to remove path'),
  })
}
