import Skeleton from '@/components/ui/Skeleton'

export default function RouteLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg">
      <Skeleton className="h-8 w-40" />
    </div>
  )
}
