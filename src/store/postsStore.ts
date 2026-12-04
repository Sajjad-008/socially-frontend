import { create } from 'zustand'
import type { Post } from '@/types'
import postsService from '@/services/postsService'
import { toast } from '@/store/toastStore'
import { getErrorMessage } from '@/utils/getErrorMessage'

interface PostsState {
  posts: Post[]
  loading: boolean
  error: string | null

  fetchPosts: () => Promise<void>
  toggleLike: (postId: string, userId: string) => Promise<void>
  /** true اگر پست ساخته شد؛ تا فرم فقط در موفقیت پاک شود. */
  addPost: (authorId: string, text: string) => Promise<boolean>
  deletePost: (postId: string) => Promise<void>
}

export const usePostsStore = create<PostsState>((set) => ({
  posts: [],
  loading: false,
  error: null,

  fetchPosts: async () => {
    set({ loading: true, error: null })

    try {
      const posts = await postsService.getPosts()
      set({ posts, loading: false })
    } catch {
      set({
        error: 'Failed to load posts',
        loading: false,
      })
    }
  },

  toggleLike: async (postId, userId) => {
    try {
      const updatedPost = await postsService.toggleLike(postId, userId)

      set((state) => ({
        posts: state.posts.map((post) => (post.id === postId ? updatedPost : post)),
      }))
    } catch (error) {
      toast.error(getErrorMessage(error, "Couldn't update your like. Please try again."))
    }
  },

  addPost: async (authorId, text) => {
    try {
      const newPost = await postsService.addPost({ authorId, text })

      set((state) => ({
        posts: [newPost, ...state.posts],
      }))
      return true
    } catch (error) {
      toast.error(getErrorMessage(error, "Couldn't publish your post. Please try again."))
      return false
    }
  },

  deletePost: async (postId) => {
    try {
      await postsService.deletePost(postId)

      set((state) => ({
        posts: state.posts.filter((post) => post.id !== postId),
      }))
    } catch (error) {
      toast.error(getErrorMessage(error, "Couldn't delete the post. Please try again."))
    }
  },
}))

export default usePostsStore
