import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import CurrentUserCard from '@/components/shared/CurrentUserCard'
import ErrorState from '@/components/ui/ErrorState'
import NotificationList from '@/features/notifications/components/NotificationList'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useSession } from '@/hooks/useSession'
import { useNotificationsStore } from '@/store/notificationStore'
import { usePostsStore } from '@/store/postsStore'
import { useUsersStore } from '@/store/usersStore'

export default function NotificationPage() {
  const navigate = useNavigate()
  const { isLoggedIn, isError: sessionError, error: sessionErr, refetch: refetchSession } =
    useSession()
  const { user } = useCurrentUser()
  const userId = user?.id

  const users = useUsersStore((state) => state.users)
  const usersError = useUsersStore((state) => state.error)
  const fetchUsers = useUsersStore((state) => state.fetchUsers)

  const posts = usePostsStore((state) => state.posts)
  const postsLoading = usePostsStore((state) => state.loading)
  const postsError = usePostsStore((state) => state.error)
  const fetchPosts = usePostsStore((state) => state.fetchPosts)

  const notifications = useNotificationsStore((state) => state.notifications)
  const unreadCount = useNotificationsStore((state) => state.unreadCount)
  const notificationsLoading = useNotificationsStore((state) => state.loading)
  const notificationsError = useNotificationsStore((state) => state.error)
  const hasMore = useNotificationsStore((state) => state.hasMore)
  const loadNotifications = useNotificationsStore((state) => state.loadNotifications)
  const loadMore = useNotificationsStore((state) => state.loadMore)
  const retryNotifications = useNotificationsStore((state) => state.retry)

  useEffect(() => {
    if (!isLoggedIn && !sessionError) navigate('/login', { replace: true })
  }, [isLoggedIn, sessionError, navigate])

  useEffect(() => {
    fetchPosts()
    fetchUsers()
  }, [fetchPosts, fetchUsers])

  useEffect(() => {
    if (userId) loadNotifications(userId)
  }, [userId, loadNotifications])

  if (sessionError) {
    return (
      <AppLayout wide>
        <ErrorState error={sessionErr} onRetry={() => refetchSession()} />
      </AppLayout>
    )
  }

  if (!isLoggedIn) return null

  const error =
    notificationsError ??
    (users.length === 0 ? usersError : null) ??
    (posts.length === 0 && !postsLoading ? postsError : null)

  const retry = () => {
    if (notificationsError && notifications.length > 0) {
      retryNotifications()
      return
    }
    if (userId) loadNotifications(userId)
    fetchPosts()
    fetchUsers()
  }

  const loading =
    !error &&
    (notificationsLoading ||
      !user ||
      users.length === 0 ||
      (postsLoading && posts.length === 0))

  return (
    <AppLayout left={<CurrentUserCard />} wide={true}>
      <NotificationList
        notifications={notifications}
        users={users}
        posts={posts}
        unreadCount={unreadCount}
        loading={loading}
        hasMore={hasMore}
        onLoadMore={loadMore}
        error={error}
        onRetry={retry}
      />
    </AppLayout>
  )
}
