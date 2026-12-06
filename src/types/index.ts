export interface User {
  id: string
  name: string
  username: string
  email: string
  avatarUrl?: string
  bio?: string
  location?: string
  website?: string
  joinedAt: string
  /** قدیمی (mock). با API خالی است؛ از followingCount استفاده کنید. */
  followingIds: string[]
  followersCount?: number
  followingCount?: number
  postsCount?: number
}

export interface Comment {
  id: string
  postId: string
  /** API برای کامنت id نویسنده نمی‌دهد */
  authorId?: string
  author?: User
  text: string
  createdAt: string
}

export interface Post {
  id: string
  authorId: string
  author?: User
  text: string
  image?: string
  createdAt: string
  likedByIds: string[]
  commentsCount: number
  /** API کامنت‌ها را داخل خود پست می‌دهد */
  comments?: Comment[]
}

export type NotificationType = 'like' | 'comment' | 'follow'

export interface Notification {
  id: string
  type: NotificationType
  recipientId: string
  actorId: string
  actor: User
  postId?: string
  postText?: string
  commentText?: string
  createdAt: string
  read: boolean
}
