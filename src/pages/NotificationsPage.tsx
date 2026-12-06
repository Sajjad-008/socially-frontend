import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import CurrentUserCard from '@/components/shared/CurrentUserCard'
import ErrorState from '@/components/ui/ErrorState'
import NotificationList from '@/features/notifications/components/NotificationList'
import { useSession } from '@/hooks/useSession'
import {
  useMarkNotificationsReadMutation,
  useNotificationsQuery,
} from '@/queries/notifications'
import { getErrorMessage } from '@/utils/getErrorMessage'

export default function NotificationPage() {
  const navigate = useNavigate()
  const {
    isLoggedIn,
    isLoading: sessionLoading,
    isError: sessionError,
    error: sessionErr,
    refetch: refetchSession,
  } = useSession()

  const notificationsQuery = useNotificationsQuery(isLoggedIn)
  const notifications = notificationsQuery.data ?? []
  const error = notificationsQuery.isError
    ? getErrorMessage(notificationsQuery.error)
    : null

  const markRead = useMarkNotificationsReadMutation()

  useEffect(() => {
    if (!sessionLoading && !isLoggedIn && !sessionError) {
      navigate('/login', { replace: true })
    }
  }, [sessionLoading, isLoggedIn, sessionError, navigate])

  if (sessionError) {
    return (
      <AppLayout wide>
        <ErrorState error={sessionErr} onRetry={() => void refetchSession()} />
      </AppLayout>
    )
  }

  if (!isLoggedIn) return null

  const loading = !error && notificationsQuery.isPending

  return (
    <AppLayout left={<CurrentUserCard />} wide>
      <NotificationList
        notifications={notifications}
        loading={loading}
        error={error}
        onRetry={() => void notificationsQuery.refetch()}
        markingRead={markRead.isPending}
        onMarkAllRead={(ids) => markRead.mutate(ids)}
      />
    </AppLayout>
  )
}
