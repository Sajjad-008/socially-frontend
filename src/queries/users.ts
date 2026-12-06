import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { User } from '@/types'
import { toggleFollow } from '@/services/usersService'
import { queryKeys } from './queryKeys'

interface FollowMutationContext {
  profileSnapshots: Array<[readonly unknown[], User | undefined]>
  recommendedSnapshot: User[] | undefined
}

export function useToggleFollowMutation() {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string, FollowMutationContext>({
    mutationFn: toggleFollow,

    // شمارنده‌ها را بلافاصله به‌روزرسانی می‌کنیم تا کاربر منتظر refetch نماند.
    onMutate: async (targetUserId) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: ['profile'] }),
        queryClient.cancelQueries({ queryKey: queryKeys.recommendedUsers }),
      ])

      const profileSnapshots =
        queryClient.getQueriesData<User>({ queryKey: ['profile'] })
      const recommendedSnapshot =
        queryClient.getQueryData<User[]>(queryKeys.recommendedUsers)
      const currentUser = queryClient.getQueryData<User | null>(queryKeys.session)

      // اگر پروفایل هدف در cache باشد، از followedByIds برای تشخیص follow/unfollow
      // استفاده می‌کنیم؛ در غیر این صورت، درخواست از حالت follow فرض می‌شود.
      const targetProfile = profileSnapshots.find(
        ([, user]) => user?.id === targetUserId,
      )?.[1]
      const wasFollowing = targetProfile?.followedByIds?.includes(currentUser?.id ?? '') ?? false
      const countChange = wasFollowing ? -1 : 1

      queryClient.setQueriesData<User>({ queryKey: ['profile'] }, (user) => {
        if (!user || user.id !== targetUserId) return user

        const followedByIds = user.followedByIds ?? []
        const nextIds = currentUser
          ? wasFollowing
            ? followedByIds.filter((id) => id !== currentUser.id)
            : [...followedByIds, currentUser.id]
          : followedByIds

        return {
          ...user,
          followersCount: Math.max(0, (user.followersCount ?? 0) + countChange),
          followedByIds: nextIds,
        }
      })

      queryClient.setQueryData<User[]>(
        queryKeys.recommendedUsers,
        (users) =>
          users?.map((user) =>
            user.id === targetUserId
              ? {
                  ...user,
                  followersCount: Math.max(
                    0,
                    (user.followersCount ?? 0) + countChange,
                  ),
                }
              : user,
          ),
      )

      return { profileSnapshots, recommendedSnapshot }
    },

    // در صورت خطای API، تغییر خوش‌بینانه را برمی‌گردانیم.
    onError: (_error, _targetUserId, context) => {
      context?.profileSnapshots.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data)
      })
      queryClient.setQueryData(
        queryKeys.recommendedUsers,
        context?.recommendedSnapshot,
      )
    },

    // در پایان، اطلاعات قطعی را از سرور می‌گیریم.
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['profile'] }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.recommendedUsers,
        }),
      ])
    },
  })
}
