import { Navigate, Outlet } from 'react-router-dom'
import { useSession } from '@/hooks/useSession'
import RouteLoading from './RouteLoading'

export default function ProtectedRoute() {
  const { isLoggedIn, isLoading } = useSession()

  if (isLoading) return <RouteLoading />
  return isLoggedIn ? <Outlet /> : <Navigate to="/login" replace />
}
