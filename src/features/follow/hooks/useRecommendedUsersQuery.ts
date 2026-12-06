import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/queries/queryKeys'
import { getRecommendedUsers } from '@/services/usersService'

export function useRecommendedUsersQuery() {
  return useQuery({
    queryKey: queryKeys.recommendedUsers,
    queryFn: getRecommendedUsers,
  })
}
