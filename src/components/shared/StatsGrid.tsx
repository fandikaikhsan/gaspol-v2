"use client"

import { cn } from "@/lib/utils"

interface StatsGridProps {
  children: React.ReactNode
  columns?: 2 | 3 | 4
  className?: string
}

export function StatsGrid({
  children,
  columns = 2,
  className,
}: StatsGridProps) {
  const gridCols = {
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-2 sm:grid-cols-4",
  }[columns]

  return <div className={cn("grid gap-3", gridCols, className)}>{children}</div>
}

interface StatCardProps {
  label: string
  value: string | number
  sublabel?: string
  icon?: React.ReactNode
  variant?: "default" | "primary" | "success" | "warning"
  className?: string
}

const variantBg: Record<string, string> = {
  default: "bg-white",
  primary: "bg-surface-primary",
  success: "bg-success-surface",
  warning: "bg-warning-surface",
}

export function StatCard({
  label,
  value,
  sublabel,
  icon,
  variant = "default",
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border-2 border-border-default p-3 shadow-card",
        variantBg[variant],
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-ink-tertiary">{label}</p>
          <p className="mt-0.5 text-xl font-bold text-ink-primary">{value}</p>
          {sublabel && (
            <p className="mt-0.5 text-[11px] text-ink-tertiary">{sublabel}</p>
          )}
        </div>
        {icon && <div className="text-ink-secondary">{icon}</div>}
      </div>
    </div>
  )
}
