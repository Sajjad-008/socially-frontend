import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toggleFollow } from '@/services/usersService'
import type { User } from '@/types'
import { queryKeys } from './queryKeys'

export function useToggleFollowMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: string) => toggleFollow(userId),

    onMutate: async (userId: string) => {
      await queryClient.cancelQueries({ queryKey: ['profile'] })

      const previous = queryClient.getQueriesData<User>({ queryKey: ['profile'] })
      const me = queryClient.getQueryData<User | null>(queryKeys.session)
      if (!me) return { previous }

      const target = previous.map(([, profile]) => profile).find((p) => p?.id === userId)
      const wasFollowing = target?.followedByIds?.includes(me.id) ?? false
      const delta = wasFollowing ? -1 : 1

      queryClient.setQueriesData<User>({ queryKey: ['profile'] }, (profile) => {
        if (!profile) return profile

        if (profile.id === me.id) {
          return {
            ...profile,
            followingCount: Math.max(0, (profile.followingCount ?? 0) + delta),
          }
        }

        if (profile.id === userId) {
          const ids = profile.followedByIds ?? []
          return {
            ...profile,
            followersCount: Math.max(0, (profile.followersCount ?? 0) + delta),
            followedByIds: wasFollowing
              ? ids.filter((id) => id !== me.id)
              : [...ids, me.id],
          }
        }

        return profile
      })

      return { previous }
    },

    onError: (_error, _userId, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data))
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'], refetchType: 'none' })
      queryClient.invalidateQueries({ queryKey: queryKeys.recommendedUsers })
    },
  })
}
