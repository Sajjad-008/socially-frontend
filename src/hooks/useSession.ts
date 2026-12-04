import { useSessionQuery } from '@/queries/session'

export function useSession() {
  const { data, isPending, isError, error, refetch, isRefetching } = useSessionQuery()
  const user = data ?? null

  return {
    user,
    isLoggedIn: user !== null,
    isLoading: isPending,
    /** خطای واقعی (شبکه/سرور). 401 یعنی «وارد نشده» و خطا حساب نمی‌شود. */
    isError: isError && data === undefined,
    error,
    refetch,
    isRefetching,
    currentUserId: user?.id ?? null,
  }
}
