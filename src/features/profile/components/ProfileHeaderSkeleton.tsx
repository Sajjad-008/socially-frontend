import Skeleton from '@/components/ui/Skeleton'

export default function ProfileHeaderSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="flex flex-col items-center gap-5 rounded-xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="h-12 w-12 rounded-full" />
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-24" />
      </div>
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-9 w-full" />
      <Skeleton className="h-4 w-36 self-start" />
    </section>
  )
}
