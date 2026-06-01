import { Skeleton } from '@/components/ui/skeleton'

export function TicketDetailSkeleton() {
  return (
    <div className="grid grid-cols-[1fr_260px] gap-6 items-start">
      {/* Left column */}
      <div className="space-y-5">
        <div className="space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-7 w-2/3" />
        </div>
        <div className="space-y-2.5">
          <Skeleton className="h-3 w-8" />
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-9 w-9 rounded-full shrink-0" />
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
        </div>
        <div className="card-panel space-y-4">
          <Skeleton className="h-3 w-16" />
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-5/6" />
            <Skeleton className="h-3.5 w-3/5" />
          </div>
        </div>
        <div className="card-panel space-y-4">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-20 w-full rounded-lg" />
        </div>
      </div>

      {/* Right column */}
      <div className="card-panel space-y-5">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-8 w-full rounded-lg" />
          </div>
        ))}
        <div className="border-t pt-5 space-y-4">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="space-y-1.5">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
