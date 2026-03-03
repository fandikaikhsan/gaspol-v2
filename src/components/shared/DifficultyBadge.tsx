"use client"

import { cn } from "@/lib/utils"
import { DIFFICULTY_POINTS } from "@/lib/design-tokens"

interface DifficultyBadgeProps {
  difficulty: "L1" | "L2" | "L3"
  showPoints?: boolean
  size?: "sm" | "md"
  className?: string
}

const difficultyConfig = {
  L1: {
    label: "Mudah",
    color: "bg-success-surface text-success-text",
    points: DIFFICULTY_POINTS.L1,
  },
  L2: {
    label: "Sedang",
    color: "bg-warning-surface text-warning-text",
    points: DIFFICULTY_POINTS.L2,
  },
  L3: {
    label: "Sulit",
    color: "bg-error-surface text-error-text",
    points: DIFFICULTY_POINTS.L3,
  },
}

export function DifficultyBadge({
  difficulty,
  showPoints = false,
  size = "sm",
  className,
}: DifficultyBadgeProps) {
  const config = difficultyConfig[difficulty]

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-medium",
        config.color,
        size === "sm" ? "h-5 px-2 text-[11px]" : "h-6 px-2.5 text-xs",
        className,
      )}
    >
      {config.label}
      {showPoints && <span className="opacity-70">+{config.points}pt</span>}
    </span>
  )
}
