import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/features/auth/context'
import { callResumeAgent, resumesKey, subscribeToResumes } from './api'
import type { ResumeAgentRequest, ResumeDoc } from './types'

export function useResumes() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const uid = user?.uid

  useEffect(() => {
    if (!uid) return
    return subscribeToResumes(
      uid,
      (resumes) => queryClient.setQueryData(resumesKey(uid), resumes),
      (error) => console.error('resumes subscription failed', error),
    )
  }, [uid, queryClient])

  return useQuery<ResumeDoc[]>({
    queryKey: resumesKey(uid ?? 'anonymous'),
    queryFn: () => new Promise<ResumeDoc[]>(() => {}), // data arrives via subscription
    staleTime: Infinity,
    enabled: !!uid,
  })
}

export function useResumeAgent(onChunk: (text: string) => void) {
  return useMutation({
    mutationFn: (request: ResumeAgentRequest) => callResumeAgent(request, onChunk),
  })
}
