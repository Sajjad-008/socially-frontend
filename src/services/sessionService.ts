import { ApiError } from '@/api/ApiError'
import { request } from '@/api/client'
import { mapUser } from '@/api/mappers'
import type { ApiSessionData } from '@/types/api'
import type { User } from '@/types'

export async function getSession(): Promise<User | null> {
  try {
    const data = await request<ApiSessionData>({
      method: 'GET',
      url: '/api/authentication/session',
    })
    return mapUser(data.user)
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 401))
      return null
    throw error
  }
}
