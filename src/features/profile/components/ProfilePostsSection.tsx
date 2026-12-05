import { useState } from 'react'
import { HeartIcon, PostIcon } from '@/components/icons'
import EmptyState from '@/components/ui/EmptyState'
import ErrorState from '@/components/ui/ErrorState'
import Tabs from '@/components/ui/Tabs'
import DeletePostDialog from '@/features/feed/components/DeletePostDialog'
import PostComments from '@/features/feed/components/PostComments'
import PostList from '@/features/feed/components/PostList'
import {
  useDeletePostMutation,
  useToggleLikeMutation,
  useUserLikesQuery,
  useUserPostsQuery,
} from '@/queries/posts'
import type { User } from '@/types'

type TabId = 'posts' | 'likes'

const TAB_ITEMS = [
  { id: 'posts', label: 'Posts', icon: <PostIcon /> },
  { id: 'likes', label: 'Likes', icon: <HeartIcon /> },
]

interface ProfilePostsSectionProps {
  profileUser: User
  currentUser: User
}

export default function ProfilePostsSection({
  profileUser,
  currentUser,
}: ProfilePostsSectionProps) {
  const [tab, setTab] = useState<TabId>('posts')
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null)
  const [postToDelete, setPostToDelete] = useState<string | null>(null)

  const postsQuery = useUserPostsQuery(profileUser.id)
  const likesQuery = useUserLikesQuery(profileUser.id)
  const toggleLikeMutation = useToggleLikeMutation()
  const deletePostMutation = useDeletePostMutation()

  const activeQuery = tab === 'posts' ? postsQuery : likesQuery
  const visiblePosts = activeQuery.data ?? []
  const showError = activeQuery.isError && activeQuery.data === undefined
  const isInitialLoading = activeQuery.isPending

  const likedPostIds = visiblePosts
    .filter((post) => post.likedByIds.includes(currentUser.id))
    .map((post) => post.id)

  const isOwnProfile = profileUser.id === currentUser.id

  let body
  if (showError) {
    body = (
      <ErrorState
        title="Couldn't load posts"
        error={activeQuery.error}
        onRetry={() => void activeQuery.refetch()}
        isRetrying={activeQuery.isRefetching}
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
        currentUserId={currentUser.id}
        loading={isInitialLoading}
        likedPostIds={likedPostIds}
        onLike={(postId) => toggleLikeMutation.mutate({ postId, userId: currentUser.id })}
        onToggleComments={(postId) =>
          setOpenCommentsId((current) => (current === postId ? null : postId))
        }
        onDelete={isOwnProfile ? setPostToDelete : undefined}
        openCommentsId={openCommentsId}
        renderComments={(post) => (
          <PostComments className="mt-4" post={post} currentUser={currentUser} />
        )}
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
