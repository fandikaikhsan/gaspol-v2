import { SkeletonList } from "@/components/shared/SkeletonCard"

export default function StudentLoading() {
  return (
    <div className="min-h-screen bg-surface-primary px-4 py-6">
      <div className="mx-auto space-y-4">
        {/* Header skeleton */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-4 w-24 animate-pulse rounded-lg bg-surface-secondary" />
            <div className="h-6 w-40 animate-pulse rounded-lg bg-surface-secondary" />
          </div>
          <div className="h-10 w-10 animate-pulse rounded-full bg-surface-secondary" />
        </div>
        {/* Content skeleton */}
        <SkeletonList count={4} />
      </div>
    </div>
  )
}
