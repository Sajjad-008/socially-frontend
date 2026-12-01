import { request } from '@/api/client'
import { mapProfile } from '@/api/mappers'
import type { ApiProfile } from '@/types/api'
import type { User } from '@/types'

export async function getProfileByUsername(username: string): Promise<User> {
  const data = await request<ApiProfile>({
    method: 'GET',
    url: `/api/users/${encodeURIComponent(username)}/profile`,
  })
  return mapProfile(data)
}
