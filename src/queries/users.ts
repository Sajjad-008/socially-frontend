import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getProfileByUsername,
  getUserPosts,
  getUserLikes,
  toggleFollow,
} from '@/services/usersService'
import { queryKeys } from './queryKeys'

export function useProfileQuery(username: string | undefined) {
  return useQuery({
    queryKey: queryKeys.profile(username ?? ''),
    queryFn: () => getProfileByUsername(username as string),
    enabled: Boolean(username),
  })
}

export function useUserPostsQuery(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.userPosts(userId ?? ''),
    queryFn: () => getUserPosts(userId as string),
    enabled: Boolean(userId),
  })
}

export function useUserLikesQuery(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.userLikes(userId ?? ''),
    queryFn: () => getUserLikes(userId as string),
    enabled: Boolean(userId),
  })
}

export function useToggleFollowMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: string) => toggleFollow(userId),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['profile'] }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.recommendedUsers,
        }),
      ])
    },
  })
}
