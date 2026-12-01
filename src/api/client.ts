import axios, { isAxiosError, type AxiosRequestConfig } from 'axios'
import type { ApiEnvelope } from '@/types/api'
import { ApiError } from './ApiError'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.response.use(
  (response) => {
    const body = response.data as Partial<ApiEnvelope<unknown>> | undefined
    if (body && body.success === false) {
      return Promise.reject(ApiError.fromBody(body, response.status))
    }
    return response
  },
  (error: unknown) => {
    if (isAxiosError(error)) {
      if (!error.response) {
        return Promise.reject(
          new ApiError('Network error. Please check your connection.', 0),
        )
      }
      return Promise.reject(ApiError.fromBody(error.response.data, error.response.status))
    }
    return Promise.reject(error)
  },
)

export async function request<T = void>(config: AxiosRequestConfig): Promise<T> {
  const response = await apiClient.request<ApiEnvelope<T>>(config)
  return response.data.data
}
