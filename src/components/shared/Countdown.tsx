"use client"

import { useEffect, useState, useCallback } from "react"
import { cn } from "@/lib/utils"

interface CountdownProps {
  targetDate: Date
  className?: string
}

export function Countdown({ targetDate, className }: CountdownProps) {
  const calculateDays = useCallback(() => {
    const now = new Date()
    const diff = targetDate.getTime() - now.getTime()
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
  }, [targetDate])

  const [daysLeft, setDaysLeft] = useState(calculateDays)

  useEffect(() => {
    setDaysLeft(calculateDays())
    const interval = setInterval(() => {
      setDaysLeft(calculateDays())
    }, 60_000) // Update every minute
    return () => clearInterval(interval)
  }, [calculateDays])

  const urgencyClass =
    daysLeft <= 7
      ? "text-error-text"
      : daysLeft <= 30
        ? "text-warning-text"
        : "text-ink-primary"

  return (
    <div className={cn("flex items-baseline gap-1.5", className)}>
      <span className={cn("text-2xl font-bold tabular-nums", urgencyClass)}>
        {daysLeft}
      </span>
      <span className="text-sm text-ink-tertiary">hari lagi</span>
    </div>
  )
}
