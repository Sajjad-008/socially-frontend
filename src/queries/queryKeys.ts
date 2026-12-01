export const queryKeys = {
  session: ['session'] as const,
  profile: (username: string) => ['profile', username] as const,
  recommendedUsers: ['users', 'recommended'] as const,
  posts: ['posts'] as const,
  userPosts: (userId: string) => ['posts', 'user', userId] as const,
  userLikes: (userId: string) => ['posts', 'likes', userId] as const,
  notifications: ['notifications'] as const,
}
