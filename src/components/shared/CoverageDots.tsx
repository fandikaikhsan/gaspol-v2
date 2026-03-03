"use client"

import { cn } from "@/lib/utils"
import { Check } from "lucide-react"

interface CoverageDotsProps {
  covered: number
  total: number
  label?: string
  showFraction?: boolean
  className?: string
}

export function CoverageDots({
  covered,
  total,
  label,
  showFraction = true,
  className,
}: CoverageDotsProps) {
  return (
    <div className={cn("w-full", className)}>
      {(label || showFraction) && (
        <div className="flex items-center justify-between mb-2">
          {label && (
            <span className="text-sm font-medium text-ink-primary truncate pr-2">
              {label}
            </span>
          )}
          {showFraction && (
            <span className="text-xs text-ink-tertiary whitespace-nowrap">
              {covered}/{total} skills
            </span>
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-1.5">
        {Array.from({ length: total }).map((_, i) => {
          const isCovered = i < covered
          return (
            <div
              key={i}
              className={cn(
                "h-6 w-6 rounded-full flex items-center justify-center transition-colors",
                isCovered
                  ? "bg-success text-white"
                  : "bg-border-subtle text-transparent",
              )}
            >
              {isCovered && <Check className="h-3.5 w-3.5" />}
            </div>
          )
        })}
      </div>
    </div>
  )
}
