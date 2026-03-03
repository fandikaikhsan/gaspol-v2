"use client"

import { cn } from "@/lib/utils"
import { AlertTriangle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ErrorStateProps {
  title?: string
  description?: string
  onRetry?: () => void
  className?: string
}

export function ErrorState({
  title = "Terjadi kesalahan",
  description = "Kami tidak bisa memuat data. Ini mungkin masalah sementara.",
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-12 px-6 text-center",
        className,
      )}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-error-surface">
        <AlertTriangle className="h-7 w-7 text-error-text" />
      </div>
      <h3 className="text-lg font-bold text-ink-primary">{title}</h3>
      <p className="mt-2 text-sm text-ink-tertiary leading-relaxed">
        {description}
      </p>
      {onRetry && (
        <Button
          onClick={onRetry}
          variant="outline"
          className="mt-6 gap-2 rounded-xl border-2"
        >
          <RefreshCw className="h-4 w-4" />
          Coba Lagi
        </Button>
      )}
    </div>
  )
}
