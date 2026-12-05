import { create } from 'zustand'
import notificationsService from '@/services/notificationsService'
import type { Notification } from '@/types'
import { getErrorMessage } from '@/utils/getErrorMessage'

const PAGE_SIZE = 10

type NotificationsState = {
  notifications: Notification[]
  unreadCount: number
  loading: boolean
  error: string | null
  hasMore: boolean
  page: number
  userId: string | null

  loadNotifications: (userId: string) => Promise<void>

  loadMore: () => Promise<void>

  /** دوباره همان صفحه‌ای را که شکست خورد می‌خواند. */
  retry: () => Promise<void>
}

export const useNotificationsStore = create<NotificationsState>((set, get) => {
  const fetchPage = async (userId: string, page: number) => {
    set({ loading: true, error: null })
    try {
      const res = await notificationsService.getNotifications(userId, page, PAGE_SIZE)
      if (get().userId !== userId) return
      set((state) => ({
        notifications: page === 0 ? res.items : [...state.notifications, ...res.items],
        unreadCount: res.unreadCount,
        hasMore: res.hasMore,
        page: page + 1,
        loading: false,
      }))
    } catch (error) {
      console.error('Failed to load notifications', error)
      if (get().userId === userId)
        set({ loading: false, error: getErrorMessage(error, "Couldn't load notifications.") })
    }
  }

  return {
    notifications: [],
    unreadCount: 0,
    loading: false,
    error: null,
    hasMore: true,
    page: 0,
    userId: null,

    loadNotifications: async (userId) => {
      set({ userId, notifications: [], unreadCount: 0, hasMore: true, page: 0, error: null })
      await fetchPage(userId, 0)
    },

    loadMore: async () => {
      const { userId, loading, hasMore, page, error } = get()
      if (!userId || loading || !hasMore || error) return
      await fetchPage(userId, page)
    },

    retry: async () => {
      const { userId, page } = get()
      if (!userId) return
      await fetchPage(userId, page)
    },
  }
})
