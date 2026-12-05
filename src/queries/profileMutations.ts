import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateProfile } from '@/services/usersService'
import type { UpdateProfileInput } from '@/services/usersService'
import { toast } from '@/store/toastStore'
import { queryKeys } from './queryKeys'

interface UpdateProfileVariables {
  userId: string
  username: string
  data: UpdateProfileInput
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ userId, data }: UpdateProfileVariables) =>
      updateProfile(userId, data),

    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.profile(variables.username),
      })

      toast.success('Profile updated successfully.')
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to update your profile.',
      )
    },
  })
}