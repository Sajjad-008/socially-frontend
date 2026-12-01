export interface ApiEnvelope<T> {
  message: string
  success: boolean
  data: T
}

export interface ApiUser {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image: string | null
  bio?: string | null
  location?: string | null
  website?: string | null
  createdAt: string
  updatedAt: string
}

export interface ApiSessionData {
  session: {
    id: string
    userId: string
    token: string
    expiresAt: string
  }
  user: ApiUser
}

export interface ApiProfile extends ApiUser {
  _count: { followers: number; followings: number; posts: number }
  followers: unknown[]
}

export interface ApiRecommendedUser extends ApiUser {
  _count: { followers: number }
}

export interface ApiPostAuthor {
  name: string
  email: string
  image: string | null
}

export interface ApiComment {
  id: string
  content: string
  createdAt: string
  author: ApiPostAuthor
}

export interface ApiPost {
  id: string
  authorId: string
  content: string
  image: string | null
  createdAt: string
  updatedAt: string
  author: ApiPostAuthor
  likes: { userId: string }[]
  comments: ApiComment[]
  _count: { likes: number; comments: number }
}
