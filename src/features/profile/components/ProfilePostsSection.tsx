import { useState } from 'react'
import { HeartIcon, PostIcon } from '@/components/icons'
import EmptyState from '@/components/ui/EmptyState'
import Tabs from '@/components/ui/Tabs'
import DeletePostDialog from '@/features/feed/components/DeletePostDialog'
import PostComments from '@/features/feed/components/PostComments'
import PostList from '@/features/feed/components/PostList'
import {
  useUserPostsQuery,
  useUserLikesQuery,
  useToggleLikeMutation,
  useDeletePostMutation,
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
  users: User[]
}

export default function ProfilePostsSection({
  profileUser,
  currentUser,
  users,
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
  const isInitialLoading = activeQuery.isLoading

  const likedPostIds = visiblePosts
    .filter((post) => post.likedByIds.includes(currentUser.id))
    .map((post) => post.id)

  const isOwnProfile = profileUser.id === currentUser.id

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

      {!isInitialLoading && visiblePosts.length === 0 ? (
        <EmptyState
          message={tab === 'posts' ? 'No Posts to Show' : 'No Liked Posts to Show'}
        />
      ) : (
        <PostList
          posts={visiblePosts}
          users={users}
          currentUserId={currentUser.id}
          loading={isInitialLoading}
          likedPostIds={likedPostIds}
          onLike={(postId) =>
            toggleLikeMutation.mutate({
              postId,
              userId: currentUser.id,
            })
          }
          onToggleComments={(postId) =>
            setOpenCommentsId((current) => (current === postId ? null : postId))
          }
          onDelete={isOwnProfile ? setPostToDelete : undefined}
          openCommentsId={openCommentsId}
          renderComments={(post) => (
            <PostComments
              className="mt-4"
              postId={post.id}
              currentUser={currentUser}
              users={users}
            />
          )}
        />
      )}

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
  )
}
