import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateProfile } from '@/services/usersService'
import type { UpdateProfileInput } from '@/services/usersService'
import { toast } from '@/store/toastStore'
import type { User } from '@/types'
import { queryKeys } from './queryKeys'

interface UpdateProfileVariables {
  userId: string
  username: string
  data: UpdateProfileInput
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ userId, data }: UpdateProfileVariables) => updateProfile(userId, data),

    onSuccess: (_, variables) => {
      const { data, username } = variables

      queryClient.setQueryData<User>(queryKeys.profile(username), (old) =>
        old
          ? {
              ...old,
              name: data.name,
              bio: data.bio,
              location: data.location,
              website: data.website,
            }
          : old,
      )

      queryClient.setQueryData<User | null>(queryKeys.session, (old) =>
        old ? { ...old, name: data.name } : old,
      )

      queryClient.invalidateQueries({ queryKey: ['profile'], refetchType: 'none' })
      queryClient.invalidateQueries({ queryKey: queryKeys.posts })

      toast.success('Profile updated successfully.')
    },
  })
}
