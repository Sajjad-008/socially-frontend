import { request } from '@/api/client'
import { mapNotification } from '@/api/mappers'
import type { ApiNotification } from '@/types/api'
import type { Notification } from '@/types'

export async function getNotifications(): Promise<Notification[]> {
  const data = await request<ApiNotification[]>({
    method: 'GET',
    url: '/api/notifications',
  })

  return data.map(mapNotification)
}

export async function markNotificationsRead(ids: string[]): Promise<void> {
  await request<void>({
    method: 'PATCH',
    url: '/api/notifications',
    data: { ids },
  })
}

export const notificationsService = { getNotifications, markNotificationsRead }

export default notificationsService
