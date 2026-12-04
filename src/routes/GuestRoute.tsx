import { Navigate, Outlet } from 'react-router-dom'
import { useSession } from '@/hooks/useSession'
import RouteError from './RouteError'
import RouteLoading from './RouteLoading'

export default function GuestRoute() {
  const { isLoggedIn, isLoading, isError, error, refetch, isRefetching } = useSession()

  if (isLoading) return <RouteLoading />
  if (isError) {
    return <RouteError error={error} onRetry={() => void refetch()} isRetrying={isRefetching} />
  }
  return isLoggedIn ? <Navigate to="/" replace /> : <Outlet />
}
