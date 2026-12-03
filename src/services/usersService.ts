import { request } from '@/api/client'
import {
  mapUser,
  mapProfile,
  mapRecommendedUser,
  mapPost,
} from '@/api/mappers'
import type {
  ApiUser,
  ApiProfile,
  ApiRecommendedUser,
  ApiPost,
} from '@/types/api'
import type { Post } from '@/types'
import type { User } from '@/types'
import { users as mockUsers } from '@/mocks/users'

let users: User[] = [...mockUsers]

const delay = () => new Promise<void>((resolve) => setTimeout(resolve, 300))

export interface UpdateProfileInput {
  name: string
  bio?: string
  location?: string
  website?: string
}

// Get a user by ID from API
export async function getUserById(userId: string): Promise<User> {
  const data = await request<ApiUser>({
    method: 'GET',
    url: `/api/users/${encodeURIComponent(userId)}`,
  })

  return mapUser(data)
}

// Get a user's profile by username
export async function getProfileByUsername(username: string): Promise<User> {
  const data = await request<ApiProfile>({
    method: 'GET',
    url: `/api/users/${encodeURIComponent(username)}/profile`,
  })

  return mapProfile(data)
}

// Get a user's posts
export async function getUserPosts(userId: string): Promise<Post[]> {
  const data = await request<ApiPost[]>({
    method: 'GET',
    url: `/api/users/${encodeURIComponent(userId)}/posts`,
  })

  return data.map(mapPost)
}

// Get a user's liked posts
export async function getUserLikes(userId: string): Promise<Post[]> {
  const data = await request<ApiPost[]>({
    method: 'GET',
    url: `/api/users/${encodeURIComponent(userId)}/likes`,
  })

  return data.map(mapPost)
}

// Follow or unfollow a user
export async function toggleFollow(userId: string): Promise<void> {
  await request<void>({
    method: 'PATCH',
    url: `/api/users/${encodeURIComponent(userId)}`,
  })
}

// Update profile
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

// Get recommended users
export async function getRecommendedUsers(): Promise<User[]> {
  const data = await request<ApiRecommendedUser[]>({
    method: 'GET',
    url: '/api/users/recommend',
  })

  return data.map(mapRecommendedUser)
}


export const usersService = {
  async getUsers(): Promise<User[]> {
    await delay()
    return [...users]
  },

  async getUserById(userId: string): Promise<User | undefined> {
    await delay()
    return users.find((user) => user.id === userId)
  },

  async toggleFollow(currentUserId: string, targetId: string): Promise<User> {
    await delay()

    if (currentUserId === targetId) throw new Error('You cannot follow yourself')

    const me = users.find((user) => user.id === currentUserId)
    if (!me) throw new Error('User not found')

    const isFollowing = me.followingIds.includes(targetId)
    const updated: User = {
      ...me,
      followingIds: isFollowing
        ? me.followingIds.filter((id) => id !== targetId)
        : [...me.followingIds, targetId],
    }

    users = users.map((user) => (user.id === currentUserId ? updated : user))
    return updated
  },

  async updateProfile(userId: string, data: UpdateProfileInput): Promise<User> {
    await delay()

    const target = users.find((user) => user.id === userId)
    if (!target) throw new Error('User not found')

    const updated: User = {
      ...target,
      name: data.name.trim(),
      bio: data.bio?.trim() || undefined,
      location: data.location?.trim() || undefined,
      website: data.website?.trim() || undefined,
    }

    users = users.map((user) => (user.id === userId ? updated : user))
    return updated
  },
}

export default usersService
