import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuth } from '@/features/auth/context'
import {
  profileKey,
  subscribeToProfile,
  updateProfile,
  type UserProfile,
} from './api'

export function useProfile() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const uid = user?.uid

  useEffect(() => {
    if (!uid) return
    return subscribeToProfile(
      uid,
      (profile) => queryClient.setQueryData(profileKey(uid), profile),
      (error) => console.error('profile subscription failed', error),
    )
  }, [uid, queryClient])

  return useQuery<UserProfile>({
    queryKey: profileKey(uid ?? 'anonymous'),
    queryFn: () => new Promise<UserProfile>(() => {}), // data arrives via subscription
    staleTime: Infinity,
    enabled: !!uid,
  })
}

export function useProfileMutation() {
  const { user } = useAuth()

  return useMutation({
    mutationFn: (updates: Partial<UserProfile>) => {
      if (!user) throw new Error('Not signed in')
      return updateProfile(user.uid, updates)
    },
    onError: () => toast.error('Failed to save profile'),
  })
}
