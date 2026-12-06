import ProfileSummaryCard from '@/components/shared/ProfileSummaryCard'
import ProfileSummaryCardSkeleton from '@/components/shared/ProfileSummaryCardSkeleton'
import Card from '@/components/ui/Card'
import ErrorState from '@/components/ui/ErrorState'
import { useCurrentUser } from '@/hooks/useCurrentUser'

/** کارت ستون چپ: loading / error / داده‌ی کاربر فعلی. */
export default function CurrentUserCard() {
  const { user, followersCount, isLoading, isError, error, refetch, isRefetching } =
    useCurrentUser()

  if (isLoading) return <ProfileSummaryCardSkeleton />

  if (isError) {
    return (
      <Card>
        <ErrorState
          className="py-6"
          title="Couldn't load your profile"
          error={error}
          onRetry={refetch}
          isRetrying={isRefetching}
        />
      </Card>
    )
  }

  if (!user) return null
  return <ProfileSummaryCard user={user} followersCount={followersCount} />
}
