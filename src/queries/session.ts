import { useQuery } from '@tanstack/react-query'
import { getSession } from '@/services/sessionService'
import { queryKeys } from './queryKeys'

export function useSessionQuery() {
  return useQuery({
    queryKey: queryKeys.session,
    queryFn: getSession,
    staleTime: 5 * 60_000,
  })
}
