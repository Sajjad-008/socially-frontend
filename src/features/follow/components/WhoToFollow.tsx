import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import EmptyState from '@/components/ui/EmptyState'
import ErrorState from '@/components/ui/ErrorState'
import Skeleton from '@/components/ui/Skeleton'
import UserBadge from '@/components/ui/UserBadge'

export interface SuggestedUser {
  id: string
  name?: string
  username: string
  avatarUrl?: string | null
  followersCount: number
}

interface WhoToFollowProps {
  users: SuggestedUser[]
  isLoading?: boolean
  isError?: boolean
  error?: unknown
  onRetry?: () => void
  isRetrying?: boolean
  onFollow?: (userId: string) => void
  /** کاربری که درخواست Follow او در جریان است (دکمه‌اش غیرفعال می‌شود). */
  pendingUserId?: string | null
}

function SuggestionSkeletons() {
  return (
    <ul className="flex flex-col gap-4" aria-hidden="true">
      {Array.from({ length: 3 }).map((_, index) => (
        <li key={index} className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-8 rounded-full" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
          <Skeleton className="h-8 w-16" />
        </li>
      ))}
    </ul>
  )
}

export function WhoToFollow({
  users,
  isLoading = false,
  isError = false,
  error,
  onRetry,
  isRetrying = false,
  onFollow,
  pendingUserId = null,
}: WhoToFollowProps) {
  let body
  if (isLoading) {
    body = <SuggestionSkeletons />
  } else if (isError) {
    body = (
      <ErrorState
        className="py-4"
        title="Couldn't load suggestions"
        error={error}
        onRetry={onRetry}
        isRetrying={isRetrying}
      />
    )
  } else if (users.length === 0) {
    body = <EmptyState message="No suggestions right now" />
  } else {
    body = (
      <ul className="flex flex-col gap-4">
        {users.map((user) => (
          <li key={user.id} className="flex items-center justify-between gap-3">
            <UserBadge
              name={user.name}
              username={user.username}
              avatarUrl={user.avatarUrl}
              subtitle={`${user.followersCount} followers`}
              to={`/profile/${user.username}`}
            />
            <Button
              variant="tertiary"
              size="s"
              onClick={() => onFollow?.(user.id)}
              disabled={pendingUserId === user.id}
            >
              Follow
            </Button>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <Card className="p-6 text-content shadow-btn-secondary">
      <section aria-busy={isLoading}>
        <h2 className="mb-5 text-lg font-bold">Who to Follow</h2>
        {body}
      </section>
    </Card>
  )
}

export default WhoToFollow
