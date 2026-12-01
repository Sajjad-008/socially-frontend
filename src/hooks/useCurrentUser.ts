import { useProfileQuery } from '@/queries/profile'
import { useSession } from '@/hooks/useSession'

export function useCurrentUser() {
  const { user: sessionUser, isLoading: sessionLoading } = useSession()
  const profile = useProfileQuery(sessionUser?.username)

  const user = profile.data ?? sessionUser

  return {
    user,
    followersCount: profile.data?.followersCount ?? 0,
    isLoading: sessionLoading || (sessionUser !== null && profile.isPending),
  }
}

export default useCurrentUser
