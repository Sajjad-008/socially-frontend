import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toggleFollow } from '@/services/usersService'
import { queryKeys } from './queryKeys'

export function useToggleFollowMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: string) => toggleFollow(userId),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['profile'] }),
        queryClient.invalidateQueries({ queryKey: queryKeys.recommendedUsers }),
      ])
    },
  })
}
