import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/features/auth/context'
import { applicationsKey, subscribeToApplications } from '../api/applications'
import type { JobApplication } from '../types'

/**
 * Realtime applications list: a Firestore onSnapshot subscription pushes
 * data into the Query cache (TkDodo bridge pattern), so consumers read
 * from useQuery with staleTime: Infinity and never refetch.
 */
export function useApplications() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const uid = user?.uid

  useEffect(() => {
    if (!uid) return
    return subscribeToApplications(
      uid,
      (applications) => queryClient.setQueryData(applicationsKey(uid), applications),
      (error) => console.error('applications subscription failed', error),
    )
  }, [uid, queryClient])

  return useQuery<JobApplication[]>({
    queryKey: applicationsKey(uid ?? 'anonymous'),
    queryFn: () => new Promise<JobApplication[]>(() => {}), // data arrives via subscription
    staleTime: Infinity,
    enabled: !!uid,
  })
}

export function useApplication(id: string) {
  const query = useApplications()
  return {
    ...query,
    data: query.data?.find((application) => application.id === id),
  }
}
