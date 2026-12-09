import { useState } from 'react'
import { useAddCommentMutation } from '@/queries/posts'
import type { Post, User } from '@/types'
import CommentSection, { type CommentWithAuthor } from './CommentSection'

interface PostCommentsProps {
  post: Post
  currentUser: User
  className?: string
}

export default function PostComments({
  post,
  currentUser,
  className,
}: PostCommentsProps) {
  const addComment = useAddCommentMutation()
  const [text, setText] = useState('')

  async function handleSubmit() {
    const value = text.trim()
    if (!value || addComment.isPending) return

    try {
      await addComment.mutateAsync({ postId: post.id, text: value, currentUser })
      setText('')
    } catch {
      // خطا با toast (MutationCache) نشان داده می‌شود و متن فرم می‌ماند
    }
  }

  const items: CommentWithAuthor[] = (post.comments ?? []).flatMap((comment) =>
    comment.author ? [{ comment, author: comment.author }] : [],
  )

  return (
    <CommentSection
      className={className}
      items={items}
      currentUser={currentUser}
      value={text}
      onChange={setText}
      onSubmit={handleSubmit}
      isSubmitting={addComment.isPending}
    />
  )
}
