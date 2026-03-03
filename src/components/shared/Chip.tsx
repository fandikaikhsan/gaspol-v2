"use client"

import { cn } from "@/lib/utils"

interface ChipProps {
  label: string
  active?: boolean
  variant?: "filter" | "status" | "tag"
  color?: "default" | "success" | "warning" | "error" | "info"
  onClick?: () => void
  className?: string
}

const statusColors = {
  default: "bg-surface-secondary text-ink-secondary",
  success: "bg-success-surface text-success-text",
  warning: "bg-warning-surface text-warning-text",
  error: "bg-error-surface text-error-text",
  info: "bg-info-surface text-info-text",
}

export function Chip({
  label,
  active = false,
  variant = "filter",
  color = "default",
  onClick,
  className,
}: ChipProps) {
  if (variant === "filter") {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "inline-flex items-center h-8 px-3 rounded-full text-sm font-medium transition-colors duration-150 whitespace-nowrap",
          active
            ? "bg-ink-primary text-ink-inverse"
            : "bg-white text-ink-secondary border-2 border-border-default hover:border-ink-primary",
          className,
        )}
      >
        {label}
      </button>
    )
  }

  if (variant === "status") {
    return (
      <span
        className={cn(
          "inline-flex items-center h-6 px-2.5 rounded-full text-xs font-medium",
          active ? "bg-ink-primary text-ink-inverse" : statusColors[color],
          className,
        )}
      >
        {label}
      </span>
    )
  }

  // tag variant
  return (
    <span
      className={cn(
        "inline-flex items-center h-6 px-2.5 rounded-full text-xs font-medium bg-surface-secondary text-ink-secondary border border-border-subtle",
        className,
      )}
    >
      {label}
    </span>
  )
}
