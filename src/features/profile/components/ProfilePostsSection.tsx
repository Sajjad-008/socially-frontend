import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HeartIcon, PostIcon } from '@/components/icons'
import EmptyState from '@/components/ui/EmptyState'
import ErrorState from '@/components/ui/ErrorState'
import Tabs from '@/components/ui/Tabs'
import DeletePostDialog from '@/features/feed/components/DeletePostDialog'
import PostComments from '@/features/feed/components/PostComments'
import PostList from '@/features/feed/components/PostList'
import {
  useDeletePostMutation,
  usePostsQuery,
  useToggleLikeMutation,
} from '@/queries/posts'
import type { User } from '@/types'

type TabId = 'posts' | 'likes'

const TAB_ITEMS = [
  { id: 'posts', label: 'Posts', icon: <PostIcon /> },
  { id: 'likes', label: 'Likes', icon: <HeartIcon /> },
]

interface ProfilePostsSectionProps {
  profileUser: User
  currentUser: User | null
}

export default function ProfilePostsSection({
  profileUser,
  currentUser,
}: ProfilePostsSectionProps) {
  const navigate = useNavigate()
  const [tab, setTab] = useState<TabId>('posts')
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null)
  const [postToDelete, setPostToDelete] = useState<string | null>(null)

  const postsQuery = usePostsQuery()
  const toggleLikeMutation = useToggleLikeMutation()
  const deletePostMutation = useDeletePostMutation()

  const allPosts = postsQuery.data ?? []
  const visiblePosts =
    tab === 'posts'
      ? allPosts.filter((post) => post.authorId === profileUser.id)
      : allPosts.filter((post) => post.likedByIds.includes(profileUser.id))

  const likedPostIds = currentUser
    ? allPosts
        .filter((post) => post.likedByIds.includes(currentUser.id))
        .map((post) => post.id)
    : []

  const showError = postsQuery.isError && postsQuery.data === undefined
  const isInitialLoading = postsQuery.isPending
  const isOwnProfile = currentUser?.id === profileUser.id

  const goToLogin = () => navigate('/login')

  let body
  if (showError) {
    body = (
      <ErrorState
        title="Couldn't load posts"
        error={postsQuery.error}
        onRetry={() => void postsQuery.refetch()}
        isRetrying={postsQuery.isRefetching}
      />
    )
  } else if (!isInitialLoading && visiblePosts.length === 0) {
    body = (
      <EmptyState
        message={tab === 'posts' ? 'No Posts to Show' : 'No Liked Posts to Show'}
      />
    )
  } else {
    body = (
      <PostList
        posts={visiblePosts}
        currentUserId={currentUser?.id ?? ''}
        loading={isInitialLoading}
        likedPostIds={likedPostIds}
        onLike={(postId) => {
          if (!currentUser) return goToLogin()
          toggleLikeMutation.mutate({ postId, userId: currentUser.id })
        }}
        onToggleComments={(postId) => {
          if (!currentUser) return goToLogin()
          setOpenCommentsId((current) => (current === postId ? null : postId))
        }}
        onDelete={isOwnProfile ? setPostToDelete : undefined}
        deletingPostId={
          deletePostMutation.isPending ? (deletePostMutation.variables ?? null) : null
        }
        openCommentsId={openCommentsId}
        renderComments={(post) =>
          currentUser ? (
            <PostComments className="mt-4" post={post} currentUser={currentUser} />
          ) : null
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <Tabs
        items={TAB_ITEMS}
        activeId={tab}
        onChange={(id) => {
          setTab(id as TabId)
          setOpenCommentsId(null)
        }}
      />

      {body}

      <DeletePostDialog
        open={postToDelete !== null}
        onClose={() => setPostToDelete(null)}
        onConfirm={() => {
          if (postToDelete) deletePostMutation.mutate(postToDelete)
        }}
      />
    </div>
  )
}
