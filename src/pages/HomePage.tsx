import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import ProfileSummaryCard from '@/components/shared/ProfileSummaryCard'
import Skeleton from '@/components/ui/Skeleton'
import WelcomeCard from '@/features/auth/components/WelcomeCard'
import CreatePost from '@/features/feed/components/CreatePost'
import PostComments from '@/features/feed/components/PostComments'
import PostList from '@/features/feed/components/PostList'
import DeletePostDialog from '@/features/feed/components/DeletePostDialog'
import FollowSuggestions from '@/features/follow/components/FollowSuggestions'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useSession } from '@/hooks/useSession'
import { useUsersStore } from '@/store/usersStore'
import {
  usePostsQuery,
  useToggleLikeMutation,
  useDeletePostMutation,
} from '@/queries/posts'

export default function HomePage() {
  const navigate = useNavigate()
  const { isLoggedIn } = useSession()
  const { user, followersCount } = useCurrentUser()

  const users = useUsersStore((state) => state.users)
  const fetchUsers = useUsersStore((state) => state.fetchUsers)

  const { data: posts = [], isLoading: postsLoading } = usePostsQuery()
  const toggleLikeMutation = useToggleLikeMutation()
  const deletePostMutation = useDeletePostMutation()

  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null)
  const [postToDelete, setPostToDelete] = useState<string | null>(null)

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const goToLogin = () => navigate('/login')

  const handleLike = (postId: string) => {
    if (!isLoggedIn) return goToLogin()

    if (user) {
      toggleLikeMutation.mutate({
        postId,
        userId: user.id,
      })
    }
  }

  const handleToggleComments = (postId: string) => {
    if (!isLoggedIn) return goToLogin()

    setOpenCommentsId((current) => (current === postId ? null : postId))
  }

  const likedPostIds = user
    ? posts.filter((post) => post.likedByIds.includes(user.id)).map((post) => post.id)
    : []

  let left

  if (!isLoggedIn) {
    left = <WelcomeCard />
  } else if (user) {
    left = <ProfileSummaryCard user={user} followersCount={followersCount} />
  } else {
    left = <Skeleton className="h-64 w-full rounded-xl" />
  }

  const right = isLoggedIn && user ? <FollowSuggestions currentUser={user} /> : undefined

  const feedLoading = postsLoading || users.length === 0

  return (
    <AppLayout left={left} right={right}>
      <div className="flex flex-col gap-4">
        {isLoggedIn && user && <CreatePost currentUser={user} />}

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
              />
            ) : null
          }
        />

        <DeletePostDialog
          open={postToDelete !== null}
          onClose={() => setPostToDelete(null)}
          onConfirm={() => {
            if (postToDelete) {
              deletePostMutation.mutate(postToDelete)
              setPostToDelete(null)
            }
          }}
        />
      </div>
    </AppLayout>
  )
}
