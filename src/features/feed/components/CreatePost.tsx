import { useState } from 'react'
import ComposeBox from '@/components/shared/ComposeBox'
import Card from '@/components/ui/Card'
import { useCreatePostMutation } from '@/queries/posts'
import type { User } from '@/types'

interface CreatePostProps {
  currentUser: User
}

export default function CreatePost({ currentUser }: CreatePostProps) {
  const [text, setText] = useState('')
  const createPostMutation = useCreatePostMutation()

  async function handleSubmit() {
    const value = text.trim()
    if (!value || createPostMutation.isPending) return

    try {
      await createPostMutation.mutateAsync({
        text: value,
        currentUser,
      })
      setText('')
    } catch {
      // Error is handled by the mutation.
    }
  }

  return (
    <Card className="p-4">
      <ComposeBox
        user={currentUser}
        placeholder="What's on your mind?"
        value={text}
        onChange={setText}
        onSubmit={handleSubmit}
        submitLabel="Post"
        isSubmitting={createPostMutation.isPending}
      />
    </Card>
  )
}
