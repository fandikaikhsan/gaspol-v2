"use client"

import { cn } from "@/lib/utils"
import type { LucideIcon } from "lucide-react"

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description: string
  action?: React.ReactNode
  className?: string
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-12 px-6 text-center",
        className,
      )}
    >
      {Icon && (
        <div className="mb-4">
          <Icon className="h-10 w-10 text-ink-tertiary" />
        </div>
      )}
      <h3 className="text-lg font-bold text-ink-primary">{title}</h3>
      <p className="mt-2 text-sm text-ink-tertiary leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
