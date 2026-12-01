import { useSessionQuery } from '@/queries/session'

export function useSession() {
  const { data, isPending } = useSessionQuery()
  const user = data ?? null

  return {
    user,
    isLoggedIn: user !== null,
    isLoading: isPending,
    currentUserId: user?.id ?? null,
  }
}
