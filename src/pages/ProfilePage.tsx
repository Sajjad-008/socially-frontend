import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import ProfileSummaryCard from '@/components/shared/ProfileSummaryCard'
import ProfileSummaryCardSkeleton from '@/components/shared/ProfileSummaryCardSkeleton'
import ErrorState from '@/components/ui/ErrorState'
import Skeleton from '@/components/ui/Skeleton'
import FollowSuggestions from '@/features/follow/components/FollowSuggestions'
import EditProfileDialog from '@/features/profile/components/EditProfileDialog'
import ProfileHeader from '@/features/profile/components/ProfileHeader'
import ProfileHeaderSkeleton from '@/features/profile/components/ProfileHeaderSkeleton'
import ProfilePostsSection from '@/features/profile/components/ProfilePostsSection'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { usePostsQuery } from '@/queries/posts'
import { useUpdateProfileMutation } from '@/queries/profileMutations'

export default function ProfilePage() {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  const { user, followersCount, isLoading, isError, error, isRefetching, refetch } =
    useCurrentUser()

  const postsQuery = usePostsQuery()
  const updateProfileMutation = useUpdateProfileMutation()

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
          postsCount={
            postsQuery.data
              ? postsQuery.data.filter((post) => post.authorId === user.id).length
              : (user.postsCount ?? 0)
          }
          isOwnProfile
          isFollowing={false}
          onEditProfile={() => setIsEditDialogOpen(true)}
        />

        <ProfilePostsSection profileUser={user} currentUser={user} />
      </div>

      <EditProfileDialog
        open={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        user={user}
        onSave={(data) =>
          updateProfileMutation.mutateAsync({
            userId: user.id,
            username: user.username,
            data,
          })
        }
        isSaving={updateProfileMutation.isPending}
      />
    </AppLayout>
  )
}
