import { useQuery } from '@tanstack/react-query'
import { getProfileByUsername } from '@/services/profileService'
import { queryKeys } from './queryKeys'

export function useProfileQuery(username: string | undefined) {
  return useQuery({
    queryKey: queryKeys.profile(username ?? ''),
    queryFn: () => getProfileByUsername(username as string),
    enabled: Boolean(username),
  })
}
