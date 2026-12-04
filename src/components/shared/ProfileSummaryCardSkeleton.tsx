import Card from '@/components/ui/Card'
import Skeleton from '@/components/ui/Skeleton'

export default function ProfileSummaryCardSkeleton() {
  return (
    <Card className="flex flex-col items-center gap-3 p-6">
      <div aria-hidden="true" className="flex w-full flex-col items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-full" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-3 w-24 self-start" />
        <Skeleton className="h-3 w-28 self-start" />
      </div>
    </Card>
  )
}
