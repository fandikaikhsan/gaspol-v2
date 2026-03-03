"use client"

import { cn } from "@/lib/utils"

interface TimelineStep {
  label: string
  status: "completed" | "active" | "upcoming"
  date?: string
}

interface TimelineProgressProps {
  steps: TimelineStep[]
  className?: string
}

const statusClasses = {
  completed: {
    dot: "bg-success border-success",
    line: "bg-success",
    text: "text-ink-secondary",
  },
  active: {
    dot: "bg-gaspol-primary border-gaspol-primary ring-4 ring-gaspol-primary/20",
    line: "bg-border-subtle",
    text: "text-ink-primary font-semibold",
  },
  upcoming: {
    dot: "bg-white border-2 border-border-default",
    line: "bg-border-subtle",
    text: "text-ink-tertiary",
  },
}

export function TimelineProgress({ steps, className }: TimelineProgressProps) {
  return (
    <div className={cn("flex items-center w-full", className)}>
      {steps.map((step, index) => (
        <div key={index} className="flex items-center flex-1 last:flex-none">
          {/* Dot */}
          <div className="flex flex-col items-center">
            <div
              className={cn(
                "h-3.5 w-3.5 rounded-full transition-all",
                statusClasses[step.status].dot,
              )}
            />
            <span
              className={cn(
                "mt-1.5 text-[10px] whitespace-nowrap",
                statusClasses[step.status].text,
              )}
            >
              {step.label}
            </span>
            {step.date && (
              <span className="text-[9px] text-ink-tertiary">{step.date}</span>
            )}
          </div>

          {/* Line */}
          {index < steps.length - 1 && (
            <div
              className={cn(
                "flex-1 h-0.5 mx-1",
                step.status === "completed"
                  ? statusClasses.completed.line
                  : statusClasses.upcoming.line,
              )}
            />
          )}
        </div>
      ))}
    </div>
  )
}
