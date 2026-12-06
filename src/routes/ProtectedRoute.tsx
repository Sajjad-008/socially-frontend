import { Navigate, Outlet } from 'react-router-dom'
import { useSession } from '@/hooks/useSession'
import RouteError from './RouteError'
import RouteLoading from './RouteLoading'

export default function ProtectedRoute() {
  const { isLoggedIn, isLoading, isError, error, refetch, isRefetching } = useSession()

  if (isLoading) return <RouteLoading />
  // خطای شبکه نباید کاربر واردشده را به /login بفرستد.
  if (isError) {
    return <RouteError error={error} onRetry={() => void refetch()} isRetrying={isRefetching} />
  }
  return isLoggedIn ? <Outlet /> : <Navigate to="/login" replace />
}
