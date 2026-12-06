import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '@/api/ApiError'
import { getNotifications, markNotificationsRead } from '@/services/notificationsService'
import { toast } from '@/store/toastStore'
import type { Notification } from '@/types'
import { queryKeys } from './queryKeys'

export function useNotificationsQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.notifications,
    queryFn: getNotifications,
    enabled,
    retry: (failureCount: number, error: unknown) =>
      !(error instanceof ApiError && error.status === 401) && failureCount < 3,
  })
}

interface MarkReadContext {
  previous: Notification[] | undefined
}

export function useMarkNotificationsReadMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (ids: string[]) => markNotificationsRead(ids),

    onMutate: async (ids: string[]): Promise<MarkReadContext> => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications })

      const previous = queryClient.getQueryData<Notification[]>(queryKeys.notifications)
      const idSet = new Set(ids)

      queryClient.setQueryData<Notification[]>(
        queryKeys.notifications,
        (old: Notification[] | undefined) =>
          old?.map((notification) =>
            idSet.has(notification.id) ? { ...notification, read: true } : notification,
          ),
      )

      return { previous }
    },

    onError: (error: unknown, _ids: string[], context: MarkReadContext | undefined) => {
      if (context) {
        queryClient.setQueryData(queryKeys.notifications, context.previous)
      }

      toast.error(
        error instanceof Error ? error.message : 'Unable to mark notifications as read.',
      )
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
    },
  })
}
