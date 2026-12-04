import { useEffect, useState } from 'react'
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
import { usePostsStore } from '@/store/postsStore'
import { useUsersStore } from '@/store/usersStore'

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

  const users = useUsersStore((state) => state.users)
  const usersLoading = useUsersStore((state) => state.loading)
  const usersError = useUsersStore((state) => state.error)
  const fetchUsers = useUsersStore((state) => state.fetchUsers)

  const posts = usePostsStore((state) => state.posts)
  const postsLoading = usePostsStore((state) => state.loading)
  const postsError = usePostsStore((state) => state.error)
  const fetchPosts = usePostsStore((state) => state.fetchPosts)
  const toggleLike = usePostsStore((state) => state.toggleLike)
  const deletePost = usePostsStore((state) => state.deletePost)

  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null)

  const [postToDelete, setPostToDelete] = useState<string | null>(null)

  useEffect(() => {
    fetchPosts()
    fetchUsers()
  }, [fetchPosts, fetchUsers])

  if (sessionError) {
    return (
      <AppLayout>
        <ErrorState
          title="Couldn't reach the server"
          error={sessionErr}
          onRetry={() => refetchSession()}
          isRetrying={sessionRefetching}
        />
      </AppLayout>
    )
  }

  const goToLogin = () => navigate('/login')

  const handleLike = (postId: string) => {
    if (!isLoggedIn) return goToLogin()
    if (user) toggleLike(postId, user.id)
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

  // خطای بارگذاری فید (نه خطای mutationها؛ آن‌ها toast می‌شوند)
  const feedError =
    (posts.length === 0 && !postsLoading ? postsError : null) ??
    (users.length === 0 && !usersLoading ? usersError : null)
  const feedLoading =
    !feedError && ((postsLoading && posts.length === 0) || users.length === 0)

  const retryFeed = () => {
    fetchPosts()
    fetchUsers()
  }

  return (
    <AppLayout left={left} right={right}>
      <div className="flex flex-col gap-4">
        {isLoggedIn && user && <CreatePost currentUser={user} />}

        {feedError ? (
          <ErrorState
            className="rounded-xl border border-border"
            title="Couldn't load the feed"
            message={feedError}
            onRetry={retryFeed}
            isRetrying={postsLoading || usersLoading}
          />
        ) : (
          <PostList
            posts={posts}
            users={users}
            currentUserId={user?.id ?? ''}
            loading={feedLoading}
            likedPostIds={likedPostIds}
            onLike={handleLike}
            onToggleComments={handleToggleComments}
            onDelete={isLoggedIn ? setPostToDelete : undefined}
            openCommentsId={openCommentsId}
            renderComments={(post) =>
              user ? (
                <PostComments
                  className="mt-4"
                  postId={post.id}
                  currentUser={user}
                  users={users}
                  onCommentAdded={fetchPosts}
                />
              ) : null
            }
          />
        )}
        <DeletePostDialog
          open={postToDelete !== null}
          onClose={() => setPostToDelete(null)}
          onConfirm={() => {
            if (postToDelete) deletePost(postToDelete)
          }}
        />
      </div>
    </AppLayout>
  )
}
