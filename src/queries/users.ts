import { useQuery } from '@tanstack/react-query'
import {
  getProfileByUsername,
  getUserPosts,
  getUserLikes,
} from '@/services/usersService'
import { queryKeys } from './queryKeys'

// Get a user's profile by username
export function useProfileQuery(username: string | undefined) {
  return useQuery({
    queryKey: queryKeys.profile(username ?? ''),
    queryFn: () => getProfileByUsername(username as string),
    enabled: Boolean(username),
  })
}

// Get a user's posts
export function useUserPostsQuery(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.userPosts(userId ?? ''),
    queryFn: () => getUserPosts(userId as string),
    enabled: Boolean(userId),
  })
}

// Get a user's liked posts
export function useUserLikesQuery(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.userLikes(userId ?? ''),
    queryFn: () => getUserLikes(userId as string),
    enabled: Boolean(userId),
  })
}