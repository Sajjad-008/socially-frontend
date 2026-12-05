import WhoToFollow from '@/features/follow/components/WhoToFollow'
import { useRecommendedUsersQuery } from '@/features/follow/hooks/useRecommendedUsersQuery'

interface FollowSuggestionsProps {
  /**
   * نقطه‌ی اتصال به mutation فالو (نفر ۵). مثلاً:
   *   const follow = useFollowMutation()
   *   <FollowSuggestions onFollow={(id) => follow.mutate(id)}
   *                      pendingUserId={follow.isPending ? follow.variables : null} />
   * mutation باید بعد از موفقیت queryKeys.recommendedUsers را invalidate کند.
   */
  onFollow?: (userId: string) => void
  pendingUserId?: string | null
}

export default function FollowSuggestions({ onFollow, pendingUserId }: FollowSuggestionsProps) {
  const { data, isPending, isError, error, refetch, isRefetching } =
    useRecommendedUsersQuery()

  const users = (data ?? []).map((user) => ({
    id: user.id,
    name: user.name,
    username: user.username,
    avatarUrl: user.avatarUrl,
    followersCount: user.followersCount ?? 0,
  }))

  return (
    <WhoToFollow
      users={users}
      isLoading={isPending}
      isError={isError && data === undefined}
      error={error}
      onRetry={() => void refetch()}
      isRetrying={isRefetching}
      onFollow={onFollow}
      pendingUserId={pendingUserId}
    />
  )
}
