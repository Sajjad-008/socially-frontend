import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { QueryKey } from '@tanstack/react-query'
import type { Comment, Post, User } from '@/types'
import { postsService } from '@/services/postsService'
import { queryKeys } from './queryKeys'

function updatePostCaches(
  queryClient: ReturnType<typeof useQueryClient>,
  updater: (posts: Post[]) => Post[],
) {
  const queries = queryClient.getQueriesData<Post[]>({
    queryKey: queryKeys.posts,
  })

  queries.forEach(([key]) => {
    queryClient.setQueryData<Post[]>(key, (old) => (old ? updater(old) : old))
  })
}

function restorePostCaches(
  queryClient: ReturnType<typeof useQueryClient>,
  previous: [QueryKey, Post[] | undefined][],
) {
  previous.forEach(([key, data]) => {
    queryClient.setQueryData(key, data)
  })
}

export function usePostsQuery() {
  return useQuery({
    queryKey: queryKeys.posts,
    queryFn: postsService.getPosts,
  })
}

export function useUserPostsQuery(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.userPosts(userId ?? ''),
    queryFn: () => postsService.getPostsByAuthor(userId as string),
    enabled: Boolean(userId),
  })
}

export function useUserLikesQuery(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.userLikes(userId ?? ''),
    queryFn: () => postsService.getLikedPosts(userId as string),
    enabled: Boolean(userId),
  })
}

interface CreatePostVariables {
  text: string
  currentUser: User
}

export function useCreatePostMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ text }: CreatePostVariables) => postsService.createPost(text),

    onSuccess: (created, variables) => {
      const newPost: Post = {
        id: created.id,
        authorId: created.authorId,
        author: variables.currentUser,
        text: created.content,
        image: created.image ?? undefined,
        createdAt: created.createdAt,
        likedByIds: [],
        commentsCount: 0,
        comments: [],
      }

      queryClient.setQueryData<Post[]>(queryKeys.posts, (old) =>
        old ? [newPost, ...old] : old,
      )

      queryClient.setQueryData<Post[]>(
        queryKeys.userPosts(variables.currentUser.id),
        (old) => (old ? [newPost, ...old] : old),
      )
    },
  })
}

export function useDeletePostMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: postsService.deletePost,

    onSuccess: (_, postId) => {
      updatePostCaches(queryClient, (posts) => posts.filter((post) => post.id !== postId))
    },
  })
}

interface ToggleLikeVariables {
  postId: string
  userId: string
}

interface LikeContext {
  previous: [QueryKey, Post[] | undefined][]
}

export function useToggleLikeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ postId }: ToggleLikeVariables) => postsService.toggleLike(postId),

    onMutate: async ({ postId, userId }) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.posts,
      })

      const previous = queryClient.getQueriesData<Post[]>({
        queryKey: queryKeys.posts,
      })

      updatePostCaches(queryClient, (posts) =>
        posts.map((post) => {
          if (post.id !== postId) return post

          const isLiked = post.likedByIds.includes(userId)

          return {
            ...post,
            likedByIds: isLiked
              ? post.likedByIds.filter((id) => id !== userId)
              : [...post.likedByIds, userId],
          }
        }),
      )

      return { previous }
    },

    onError: (_, __, context: LikeContext | undefined) => {
      if (context) {
        restorePostCaches(queryClient, context.previous)
      }
    },
  })
}

interface AddCommentVariables {
  postId: string
  text: string
  currentUser: User
}

interface CommentContext {
  previous: [QueryKey, Post[] | undefined][]
}

export function useAddCommentMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ postId, text }: AddCommentVariables) =>
      postsService.addComment(postId, text),

    onMutate: async ({ postId, text, currentUser }) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.posts,
      })

      const previous = queryClient.getQueriesData<Post[]>({
        queryKey: queryKeys.posts,
      })

      const newComment: Comment = {
        id: `temp-${Date.now()}`,
        postId,
        authorId: currentUser.id,
        author: currentUser,
        text,
        createdAt: new Date().toISOString(),
      }

      updatePostCaches(queryClient, (posts) =>
        posts.map((post) =>
          post.id === postId
            ? {
                ...post,
                comments: [...(post.comments ?? []), newComment],
                commentsCount: post.commentsCount + 1,
              }
            : post,
        ),
      )

      return { previous }
    },

    onError: (_, __, context: CommentContext | undefined) => {
      if (context) {
        restorePostCaches(queryClient, context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts })
    },
  })
}
