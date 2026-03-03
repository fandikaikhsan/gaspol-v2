"use client"

import { cn } from "@/lib/utils"

interface ProgressBarProps {
  value: number
  max: number
  label?: string
  showFraction?: boolean
  size?: "sm" | "md" | "lg"
  className?: string
}

export function ProgressBar({
  value,
  max,
  label,
  showFraction = false,
  size = "md",
  className,
}: ProgressBarProps) {
  const percentage = max > 0 ? Math.min((value / max) * 100, 100) : 0

  const heightClass = {
    sm: "h-1.5",
    md: "h-2.5",
    lg: "h-4",
  }[size]

  // Color transitions based on progress
  const getBarColor = () => {
    if (percentage >= 100) return "bg-success"
    if (percentage >= 75) return "bg-success/80"
    if (percentage >= 50) return "bg-gaspol-primary"
    if (percentage >= 25) return "bg-warning"
    return "bg-gaspol-primary/60"
  }

  return (
    <div className={cn("w-full", className)}>
      {(label || showFraction) && (
        <div className="flex items-center justify-between mb-1">
          {label && <span className="text-xs text-ink-secondary">{label}</span>}
          {showFraction && (
            <span className="text-xs text-ink-tertiary">
              {value}/{max}
            </span>
          )}
        </div>
      )}
      <div
        className={cn(
          "w-full rounded-full bg-border-subtle overflow-hidden",
          heightClass,
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500 ease-out",
            getBarColor(),
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
