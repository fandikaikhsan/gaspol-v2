"use client"

import { cn } from "@/lib/utils"
import { forwardRef } from "react"

interface NeuCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?:
    | "default"
    | "yellow"
    | "sky"
    | "lavender"
    | "mint"
    | "cream"
    | "pink"
    | "dark"
    | "flat"
    | "interactive"
  size?: "sm" | "md" | "lg"
  children: React.ReactNode
}

const variantClasses: Record<string, string> = {
  default: "bg-white border-2 border-border-default shadow-card",
  yellow: "bg-surface-yellow border-2 border-border-default shadow-card",
  sky: "bg-surface-sky border-2 border-border-default shadow-card",
  lavender: "bg-surface-lavender border-2 border-border-default shadow-card",
  mint: "bg-surface-mint border-2 border-border-default shadow-card",
  cream: "bg-surface-cream border-2 border-border-default shadow-card",
  pink: "bg-surface-pink border-2 border-border-default shadow-card",
  dark: "bg-dark-surface border-2 border-dark-border shadow-elevated text-dark-text",
  flat: "bg-transparent border-0 shadow-none",
  interactive:
    "bg-white border-2 border-border-default shadow-card cursor-pointer transition-all duration-150 hover:-translate-y-0.5 hover:shadow-elevated active:translate-y-0 active:shadow-pressed",
}

const sizeClasses: Record<string, string> = {
  sm: "p-3 rounded-xl",
  md: "p-4 rounded-2xl",
  lg: "p-6 rounded-2xl",
}

export const NeuCard = forwardRef<HTMLDivElement, NeuCardProps>(
  (
    { variant = "default", size = "md", className, children, ...props },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        className={cn(variantClasses[variant], sizeClasses[size], className)}
        {...props}
      >
        {children}
      </div>
    )
  },
)
NeuCard.displayName = "NeuCard"
