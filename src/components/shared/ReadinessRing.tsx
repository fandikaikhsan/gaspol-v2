"use client"

import { cn } from "@/lib/utils"

interface ReadinessRingProps {
  percentage: number
  size?: number
  strokeWidth?: number
  label?: string
  sublabel?: string
  className?: string
}

export function ReadinessRing({
  percentage,
  size = 160,
  strokeWidth = 10,
  label,
  sublabel,
  className,
}: ReadinessRingProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (percentage / 100) * circumference

  // Color based on percentage
  const getColor = () => {
    if (percentage >= 80) return "var(--success)"
    if (percentage >= 50) return "var(--gaspol-primary)"
    if (percentage >= 25) return "var(--warning)"
    return "var(--error)"
  }

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="-rotate-90"
          viewBox={`0 0 ${size} ${size}`}
        >
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="var(--border-subtle)"
            strokeWidth={strokeWidth}
            fill="none"
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={getColor()}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-ink-primary">
            {Math.round(percentage)}%
          </span>
          {label && <span className="text-xs text-ink-tertiary">{label}</span>}
        </div>
      </div>
      {sublabel && (
        <span className="mt-2 text-sm text-ink-secondary">{sublabel}</span>
      )}
    </div>
  )
}
