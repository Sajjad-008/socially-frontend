import { Navigate, useNavigate, useParams } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import CurrentUserCard from '@/components/shared/CurrentUserCard'
import ProfileSummaryCardSkeleton from '@/components/shared/ProfileSummaryCardSkeleton'
import EmptyState from '@/components/ui/EmptyState'
import ErrorState from '@/components/ui/ErrorState'
import Skeleton from '@/components/ui/Skeleton'
import { ApiError } from '@/api/ApiError'
import WelcomeCard from '@/features/auth/components/WelcomeCard'
import FollowSuggestions from '@/features/follow/components/FollowSuggestions'
import ProfileHeader from '@/features/profile/components/ProfileHeader'
import ProfileHeaderSkeleton from '@/features/profile/components/ProfileHeaderSkeleton'
import ProfilePostsSection from '@/features/profile/components/ProfilePostsSection'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useSession } from '@/hooks/useSession'
import { useProfileQuery } from '@/queries/profile'
import { useToggleFollowMutation } from '@/queries/users'

export default function UserProfilePage() {
  const { username } = useParams()
  const navigate = useNavigate()
  const { isLoggedIn } = useSession()

  const {
    user: currentUser,
    isLoading: meLoading,
    isError: meError,
    error: meErr,
    isRefetching: meRefetching,
    refetch: refetchMe,
  } = useCurrentUser()

  const profile = useProfileQuery(username)
  const followMutation = useToggleFollowMutation()

  if (currentUser && username === currentUser.username) {
    return <Navigate to="/profile" replace />
  }

  if (meLoading || (profile.isPending && !meError)) {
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

  if (meError) {
    return (
      <AppLayout>
        <ErrorState
          className="rounded-xl border border-border"
          title="Couldn't load your profile"
          error={meErr}
          onRetry={() => refetchMe()}
          isRetrying={meRefetching}
        />
      </AppLayout>
    )
  }

  const profileUser = profile.data
  const notFound = profile.error instanceof ApiError && profile.error.status === 404

  let content
  if (profileUser) {
    const isFollowing = currentUser
      ? (profileUser.followedByIds?.includes(currentUser.id) ?? false)
      : false

    content = (
      <div className="flex flex-col gap-4">
        <ProfileHeader
          user={profileUser}
          followersCount={profileUser.followersCount ?? 0}
          postsCount={profileUser.postsCount ?? 0}
          isOwnProfile={false}
          isFollowing={isFollowing}
          onFollowToggle={() => {
            if (!currentUser) return navigate('/login')
            if (!followMutation.isPending) followMutation.mutate(profileUser.id)
          }}
        />
        <ProfilePostsSection profileUser={profileUser} currentUser={currentUser} />
      </div>
    )
  } else if (notFound) {
    content = <EmptyState message="User not found" />
  } else {
    content = (
      <ErrorState
        className="rounded-xl border border-border"
        title="Couldn't load this profile"
        error={profile.error}
        onRetry={() => profile.refetch()}
        isRetrying={profile.isRefetching}
      />
    )
  }

  return (
    <AppLayout
      left={isLoggedIn ? <CurrentUserCard /> : <WelcomeCard />}
      right={isLoggedIn ? <FollowSuggestions /> : undefined}
    >
      {content}
    </AppLayout>
  )
}
