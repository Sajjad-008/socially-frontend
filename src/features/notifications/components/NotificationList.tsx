import { useEffect, useRef, useState } from 'react'
import Button from '@/components/ui/Button'
import ErrorState from '@/components/ui/ErrorState'
import Skeleton from '@/components/ui/Skeleton'
import type { Notification } from '@/types'
import NotificationItem from './NotificationItem'

const CHUNK_SIZE = 10

type NotificationListProps = {
  notifications: Notification[]
  loading: boolean
  error?: string | null
  onRetry?: () => void
  markingRead?: boolean
  onMarkAllRead: (ids: string[]) => void
}

export default function NotificationList({
  notifications,
  loading,
  error = null,
  onRetry,
  markingRead = false,
  onMarkAllRead,
}: NotificationListProps) {
  const [visibleCount, setVisibleCount] = useState(CHUNK_SIZE)
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  const visible = notifications.slice(0, visibleCount)
  const hasMore = visibleCount < notifications.length
  const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id)

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !hasMore) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) setVisibleCount((count) => count + CHUNK_SIZE)
      },
      { rootMargin: '200px' },
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, visibleCount])

  const initialLoading = loading && notifications.length === 0

  return (
    <div className="rounded-xl border border-border">
      <div className="flex items-center gap-3 border-b border-border p-4">
        <span className="font-bold text-content">Notifications</span>
        <span className="ml-auto text-sm text-content-muted">
          {unreadIds.length} unread
        </span>
        {unreadIds.length > 0 && (
          <Button
            variant="secondary"
            size="s"
            onClick={() => onMarkAllRead(unreadIds)}
            disabled={markingRead}
          >
            Mark all as read
          </Button>
        )}
      </div>

      {error && notifications.length === 0 ? (
        <ErrorState
          title="Couldn't load notifications"
          message={error}
          onRetry={onRetry}
          isRetrying={loading}
        />
      ) : initialLoading ? (
        <div className="flex flex-col gap-4 p-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-md" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex h-32 items-center justify-center text-content-muted">
          No notifications
        </div>
      ) : (
        <div className="flex flex-col">
          {visible.map((n) => (
            <NotificationItem key={n.id} notification={n} />
          ))}

          {hasMore && <div ref={sentinelRef} className="h-1" aria-hidden />}

          {error && (
            <div className="flex flex-col items-center gap-2 p-4 text-sm text-content-muted">
              <span role="alert">{error}</span>
              {onRetry && (
                <Button variant="secondary" size="s" onClick={onRetry} disabled={loading}>
                  Try again
                </Button>
              )}
            </div>
          )}

          {!hasMore && !error && (
            <div className="flex justify-center p-4 text-sm text-content-muted">
              You&apos;re all caught up
            </div>
          )}
        </div>
      )}
    </div>
  )
}
