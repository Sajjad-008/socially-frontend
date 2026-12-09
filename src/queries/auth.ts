import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { User } from '@/types'
import { authService, type RegisterCredentials } from '@/services/authService'
import { queryKeys } from './queryKeys'

export function useLoginMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authService.login(email, password),
    meta: { skipErrorToast: true },
    onSuccess: (user) => {
      queryClient.setQueryData<User | null>(queryKeys.session, user)
    },
  })
}

export function useRegisterMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (credentials: RegisterCredentials) => authService.register(credentials),
    meta: { skipErrorToast: true },
    onSuccess: (user) => {
      queryClient.setQueryData<User | null>(queryKeys.session, user)
    },
  })
}

export function useLogoutMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      queryClient.setQueryData<User | null>(queryKeys.session, null)
      queryClient.removeQueries({ queryKey: ['profile'] })
      queryClient.removeQueries({ queryKey: queryKeys.recommendedUsers })
      queryClient.removeQueries({ queryKey: queryKeys.notifications })
    },
  })
}
