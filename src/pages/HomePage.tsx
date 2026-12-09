import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import CurrentUserCard from '@/components/shared/CurrentUserCard'
import ProfileSummaryCardSkeleton from '@/components/shared/ProfileSummaryCardSkeleton'
import ErrorState from '@/components/ui/ErrorState'
import WelcomeCard from '@/features/auth/components/WelcomeCard'
import CreatePost from '@/features/feed/components/CreatePost'
import DeletePostDialog from '@/features/feed/components/DeletePostDialog'
import PostComments from '@/features/feed/components/PostComments'
import PostList from '@/features/feed/components/PostList'
import FollowSuggestions from '@/features/follow/components/FollowSuggestions'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useSession } from '@/hooks/useSession'
import {
  useDeletePostMutation,
  usePostsQuery,
  useToggleLikeMutation,
} from '@/queries/posts'

export default function HomePage() {
  const navigate = useNavigate()
  const {
    isLoggedIn,
    isLoading: sessionLoading,
    isError: sessionError,
    error: sessionErr,
    refetch: refetchSession,
    isRefetching: sessionRefetching,
  } = useSession()
  const { user } = useCurrentUser()

  const postsQuery = usePostsQuery()
  const toggleLikeMutation = useToggleLikeMutation()
  const deletePostMutation = useDeletePostMutation()

  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null)
  const [postToDelete, setPostToDelete] = useState<string | null>(null)

  if (sessionError) {
    return (
      <AppLayout>
        <ErrorState
          title="Couldn't reach the server"
          error={sessionErr}
          onRetry={() => void refetchSession()}
          isRetrying={sessionRefetching}
        />
      </AppLayout>
    )
  }

  const posts = postsQuery.data ?? []
  const goToLogin = () => navigate('/login')

  const handleLike = (postId: string) => {
    if (!isLoggedIn) return goToLogin()
    if (user) toggleLikeMutation.mutate({ postId, userId: user.id })
  }

  const handleToggleComments = (postId: string) => {
    if (!isLoggedIn) return goToLogin()
    setOpenCommentsId((current) => (current === postId ? null : postId))
  }

  const likedPostIds = user
    ? posts.filter((post) => post.likedByIds.includes(user.id)).map((post) => post.id)
    : []

  let left
  if (sessionLoading) {
    left = <ProfileSummaryCardSkeleton />
  } else if (isLoggedIn) {
    left = <CurrentUserCard />
  } else {
    left = <WelcomeCard />
  }

  const right = isLoggedIn ? <FollowSuggestions /> : undefined

  return (
    <AppLayout left={left} right={right}>
      <div className="flex flex-col gap-4">
        {isLoggedIn && user && <CreatePost currentUser={user} />}

        {postsQuery.isError && postsQuery.data === undefined ? (
          <ErrorState
            className="rounded-xl border border-border"
            title="Couldn't load the feed"
            error={postsQuery.error}
            onRetry={() => void postsQuery.refetch()}
            isRetrying={postsQuery.isRefetching}
          />
        ) : (
          <PostList
            posts={posts}
            currentUserId={user?.id ?? ''}
            loading={postsQuery.isPending}
            likedPostIds={likedPostIds}
            onLike={handleLike}
            onToggleComments={handleToggleComments}
            onDelete={isLoggedIn ? setPostToDelete : undefined}
            openCommentsId={openCommentsId}
            deletingPostId={
              deletePostMutation.isPending ? (deletePostMutation.variables ?? null) : null
            }
            renderComments={(post) =>
              user ? (
                <PostComments className="mt-4" post={post} currentUser={user} />
              ) : null
            }
          />
        )}

        <DeletePostDialog
          open={postToDelete !== null}
          onClose={() => setPostToDelete(null)}
          onConfirm={() => {
            if (postToDelete) deletePostMutation.mutate(postToDelete)
          }}
        />
      </div>
    </AppLayout>
  )
}
