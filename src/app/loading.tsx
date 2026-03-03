import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gaspol-primary border-t-transparent" />
        <p className="text-sm font-medium text-ink-secondary">Memuat...</p>
      </div>
    </div>
  )
}
