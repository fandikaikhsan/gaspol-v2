"use client"

import { cn } from "@/lib/utils"
import { Loader2 } from "lucide-react"

interface PageLoadingProps {
  message?: string
  className?: string
}

export function PageLoading({ message, className }: PageLoadingProps) {
  return (
    <div
      className={cn(
        "flex min-h-[60vh] flex-col items-center justify-center",
        className,
      )}
    >
      <Loader2 className="h-8 w-8 animate-spin text-gaspol-primary" />
      {message && <p className="mt-3 text-sm text-ink-tertiary">{message}</p>}
    </div>
  )
}
