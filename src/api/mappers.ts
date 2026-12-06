import type {
  ApiComment,
  ApiNotification,
  ApiNotificationType,
  ApiPost,
  ApiPostAuthor,
  ApiProfile,
  ApiRecommendedUser,
  ApiUser,
} from '@/types/api'
import type { Comment, Notification, NotificationType, Post, User } from '@/types'

export function usernameFromEmail(email: string): string {
  return email.split('@')[0] ?? email
}

function toImageUrl(image: string | null | undefined): string | undefined {
  return image && /^https?:\/\//.test(image) ? image : undefined
}

export function mapUser(user: ApiUser): User {
  return {
    id: user.id,
    name: user.name,
    username: usernameFromEmail(user.email),
    email: user.email,
    avatarUrl: toImageUrl(user.image),
    bio: user.bio ?? undefined,
    location: user.location ?? undefined,
    website: user.website ?? undefined,
    joinedAt: user.createdAt,
    followingIds: [],
  }
}

export function mapProfile(profile: ApiProfile): User {
  return {
    ...mapUser(profile),
    followersCount: profile._count.followers,
    followingCount: profile._count.followings,
    postsCount: profile._count.posts,
    followedByIds: (profile.followers ?? []).map((follower) => follower.followerId),
  }
}

export function mapRecommendedUser(user: ApiRecommendedUser): User {
  return { ...mapUser(user), followersCount: user._count.followers }
}

function mapAuthor(author: ApiPostAuthor, id: string): User {
  return {
    id,
    name: author.name,
    username: usernameFromEmail(author.email),
    email: author.email,
    avatarUrl: toImageUrl(author.image),
    joinedAt: '',
    followingIds: [],
  }
}

export function mapComment(comment: ApiComment, postId: string): Comment {
  return {
    id: comment.id,
    postId,
    author: mapAuthor(comment.author, comment.author.email),
    text: comment.content,
    createdAt: comment.createdAt,
  }
}

export function mapPost(post: ApiPost): Post {
  return {
    id: post.id,
    authorId: post.authorId,
    author: mapAuthor(post.author, post.authorId),
    text: post.content,
    image: post.image ?? undefined,
    createdAt: post.createdAt,
    likedByIds: post.likes.map((like) => like.userId),
    commentsCount: post.comments.length,
    comments: post.comments.map((comment) => mapComment(comment, post.id)),
  }
}

const NOTIFICATION_TYPES: Record<ApiNotificationType, NotificationType> = {
  LIKE: 'like',
  COMMENT: 'comment',
  FOLLOW: 'follow',
}

export function mapNotification(notification: ApiNotification): Notification {
  const creator = notification.creator

  return {
    id: notification.id,
    type: NOTIFICATION_TYPES[notification.type],
    recipientId: notification.userId,
    actorId: notification.creatorId,
    actor: creator
      ? mapAuthor(creator, notification.creatorId)
      : {
          id: notification.creatorId,
          name: 'Someone',
          username: 'someone',
          email: '',
          joinedAt: '',
          followingIds: [],
        },
    postId: notification.postId ?? undefined,
    postText: notification.post?.content,
    commentText: notification.comment?.content,
    createdAt: notification.createdAt,
    read: notification.read,
  }
}
