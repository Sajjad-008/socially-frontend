import { useEffect } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import ProfileSummaryCard from '@/components/shared/ProfileSummaryCard'
import ProfileSummaryCardSkeleton from '@/components/shared/ProfileSummaryCardSkeleton'
import Skeleton from '@/components/ui/Skeleton'
import ErrorState from '@/components/ui/ErrorState'
import FollowSuggestions from '@/features/follow/components/FollowSuggestions'
import ProfileHeader from '@/features/profile/components/ProfileHeader'
import ProfileHeaderSkeleton from '@/features/profile/components/ProfileHeaderSkeleton'
import ProfilePostsSection from '@/features/profile/components/ProfilePostsSection'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useUsersStore } from '@/store/usersStore'

export default function ProfilePage() {
  const { user, followersCount, isLoading, isError, error, isRefetching, refetch } =
    useCurrentUser()
  const users = useUsersStore((state) => state.users)
  const fetchUsers = useUsersStore((state) => state.fetchUsers)

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  if (isLoading) {
    return (
      <AppLayout left={<ProfileSummaryCardSkeleton />}>
        <div className="flex flex-col gap-4">
          <ProfileHeaderSkeleton />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      </AppLayout>
    )
  }

  if (isError || !user) {
    return (
      <AppLayout>
        <ErrorState
          className="rounded-xl border border-border"
          title="Couldn't load your profile"
          error={error}
          onRetry={() => refetch()}
          isRetrying={isRefetching}
        />
      </AppLayout>
    )
  }

  return (
    <AppLayout
      left={<ProfileSummaryCard user={user} followersCount={followersCount} />}
      right={<FollowSuggestions />}
    >
      <div className="flex flex-col gap-4">
        <ProfileHeader
          user={user}
          followersCount={followersCount}
          postsCount={user.postsCount ?? 0}
          isOwnProfile
          isFollowing={false}
          onEditProfile={() => {}}
        />

        <ProfilePostsSection
          profileUser={user}
          currentUser={user}
          users={users}
        />
      </div>
    </AppLayout>
  )
}
