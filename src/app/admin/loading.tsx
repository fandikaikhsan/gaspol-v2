import { SkeletonList } from "@/components/shared/SkeletonCard"

export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-surface-secondary" />
        <div className="h-8 w-24 animate-pulse rounded-lg bg-surface-secondary" />
      </div>
      <SkeletonList count={5} />
    </div>
  )
}
