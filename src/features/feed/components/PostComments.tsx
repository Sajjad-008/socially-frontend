import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { Comment, Post, User } from '@/types'
import { queryKeys } from '@/queries/queryKeys'
import { useAddCommentMutation } from '@/queries/posts'
import CommentSection, { type CommentWithAuthor } from './CommentSection'

interface PostCommentsProps {
  postId: string
  currentUser: User
  users: User[]
  onCommentAdded?: () => void
  className?: string
}

export default function PostComments({
  postId,
  currentUser,
  users,
  className,
}: PostCommentsProps) {
  const queryClient = useQueryClient()
  const addCommentMutation = useAddCommentMutation()

  const [comments, setComments] = useState<Comment[]>(() => {
    const queries = queryClient.getQueriesData<Post[]>({
      queryKey: queryKeys.posts,
    })

    const post = queries
      .flatMap(([, posts]) => posts ?? [])
      .find((item) => item.id === postId)

    return post?.comments ?? []
  })

  const [text, setText] = useState('')

  async function handleSubmit() {
    const value = text.trim()
    if (!value || addCommentMutation.isPending) return

    try {
      await addCommentMutation.mutateAsync({
        postId,
        text: value,
        currentUser,
      })

      const newComment: Comment = {
        id: `temp-${Date.now()}`,
        postId,
        authorId: currentUser.id,
        author: currentUser,
        text: value,
        createdAt: new Date().toISOString(),
      }

      setComments((prev) => [...prev, newComment])
      setText('')
    } catch {
      // The mutation error is handled by React Query.
    }
  }

  const items: CommentWithAuthor[] = comments.flatMap((comment) => {
    const author = comment.author ?? users.find((user) => user.id === comment.authorId)

    return author ? [{ comment, author }] : []
  })

  return (
    <CommentSection
      className={className}
      items={items}
      currentUser={currentUser}
      value={text}
      onChange={setText}
      onSubmit={handleSubmit}
      isLoading={addCommentMutation.isPending}
    />
  )
}
