import { request } from '@/api/client'
import { mapUser } from '@/api/mappers'
import type { User } from '@/types'
import type { ApiUser } from '@/types/api'

export interface RegisterCredentials {
  name: string
  email: string
  password: string
}

interface AuthResponse {
  token: string
  user: ApiUser
}

export const authService = {
  async login(email: string, password: string): Promise<User> {
    const data = await request<AuthResponse>({
      method: 'POST',
      url: '/api/authentication/login',
      data: { email, password },
    })

    return mapUser(data.user)
  },

  async register(credentials: RegisterCredentials): Promise<User> {
    const data = await request<AuthResponse>({
      method: 'POST',
      url: '/api/authentication/register',
      data: credentials,
    })

    return mapUser(data.user)
  },

  async logout(): Promise<void> {
    await request({
      method: 'POST',
      url: '/api/authentication/logout',
    })
  },
}

export default authService
