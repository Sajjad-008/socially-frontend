import { request } from '@/api/client'
import { mapPost } from '@/api/mappers'
import type { ApiPost } from '@/types/api'
import type { Post } from '@/types'

interface ApiCreatedPost {
  id: string
  authorId: string
  content: string
  image: string | null
  createdAt: string
  updatedAt: string
}

export const postsService = {
  async getPosts(): Promise<Post[]> {
    const data = await request<ApiPost[]>({
      method: 'GET',
      url: '/api/posts',
    })

    return data.map(mapPost)
  },

  async getPostsByAuthor(authorId: string): Promise<Post[]> {
    const data = await request<ApiPost[]>({
      method: 'GET',
      url: `/api/users/${authorId}/posts`,
    })

    return data.map(mapPost)
  },

  async getLikedPosts(userId: string): Promise<Post[]> {
    const data = await request<ApiPost[]>({
      method: 'GET',
      url: `/api/users/${userId}/likes`,
    })

    return data.map(mapPost)
  },

  async createPost(text: string): Promise<ApiCreatedPost> {
    return request<ApiCreatedPost>({
      method: 'POST',
      url: '/api/posts',
      data: { content: text },
    })
  },

  async deletePost(postId: string): Promise<void> {
    await request({
      method: 'DELETE',
      url: `/api/posts/${postId}`,
    })
  },

  async toggleLike(postId: string): Promise<void> {
    await request({
      method: 'PATCH',
      url: `/api/posts/${postId}`,
    })
  },

  async addComment(postId: string, text: string): Promise<void> {
    await request({
      method: 'POST',
      url: `/api/posts/${postId}/comment`,
      data: { content: text },
    })
  },
}

export default postsService
