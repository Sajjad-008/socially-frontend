import { useProfileQuery } from '@/queries/profile'
import { useSession } from '@/hooks/useSession'

export function useCurrentUser() {
  const session = useSession()
  const sessionUser = session.user
  const profile = useProfileQuery(sessionUser?.username)

  const profileFailed = profile.isError && profile.data === undefined
  const user = profile.data ?? sessionUser

  return {
    user,
    followersCount: profile.data?.followersCount ?? 0,
    isLoading: session.isLoading || (sessionUser !== null && profile.isPending),
    isError: session.isError || profileFailed,
    error: session.isError ? session.error : profile.error,
    refetch: () => void (session.isError ? session.refetch() : profile.refetch()),
    isRefetching: session.isRefetching || profile.isRefetching,
  }
}

export default useCurrentUser
