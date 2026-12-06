import WhoToFollow from '@/features/follow/components/WhoToFollow'
import { useRecommendedUsersQuery } from '@/features/follow/hooks/useRecommendedUsersQuery'
import { useToggleFollowMutation } from '@/queries/users'

export default function FollowSuggestions() {
  const follow = useToggleFollowMutation()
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
      onFollow={(userId) => follow.mutate(userId)}
      pendingUserId={follow.isPending ? follow.variables : null}
    />
  )
}
