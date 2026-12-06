import { request } from '@/api/client'
import { mapPost, mapProfile, mapRecommendedUser, mapUser } from '@/api/mappers'
import type { ApiPost, ApiProfile, ApiRecommendedUser, ApiUser } from '@/types/api'
import type { Post, User } from '@/types'

export interface UpdateProfileInput {
  name: string
  bio?: string
  location?: string
  website?: string
}

export async function getUserById(userId: string): Promise<User> {
  const data = await request<ApiUser>({
    method: 'GET',
    url: `/api/users/${encodeURIComponent(userId)}`,
  })
  return mapUser(data)
}

export async function getProfileByUsername(username: string): Promise<User> {
  const data = await request<ApiProfile>({
    method: 'GET',
    url: `/api/users/${encodeURIComponent(username)}/profile`,
  })
  return mapProfile(data)
}

export async function getUserPosts(userId: string): Promise<Post[]> {
  const data = await request<ApiPost[]>({
    method: 'GET',
    url: `/api/users/${encodeURIComponent(userId)}/posts`,
  })
  return data.map(mapPost)
}

export async function getUserLikes(userId: string): Promise<Post[]> {
  const data = await request<ApiPost[]>({
    method: 'GET',
    url: `/api/users/${encodeURIComponent(userId)}/likes`,
  })
  return data.map(mapPost)
}

export async function toggleFollow(userId: string): Promise<void> {
  await request<void>({
    method: 'PATCH',
    url: `/api/users/${encodeURIComponent(userId)}`,
  })
}

export async function updateProfile(
  userId: string,
  data: UpdateProfileInput,
): Promise<void> {
  await request<void>({
    method: 'PUT',
    url: `/api/users/${encodeURIComponent(userId)}`,
    data,
  })
}

export async function getRecommendedUsers(): Promise<User[]> {
  const data = await request<ApiRecommendedUser[]>({
    method: 'GET',
    url: '/api/users/recommend',
  })
  return data.map(mapRecommendedUser)
}
