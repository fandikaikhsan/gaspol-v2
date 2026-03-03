"use client"

import { useRouter } from "next/navigation"
import { ArrowLeft, Bell } from "lucide-react"
import { Button } from "@/components/ui/button"

interface TopNavProps {
  title: string
  showBack?: boolean
  showNotification?: boolean
  rightAction?: React.ReactNode
}

export function TopNav({
  title,
  showBack = false,
  showNotification = false,
  rightAction,
}: TopNavProps) {
  const router = useRouter()

  return (
    <header className="sticky top-0 z-40 bg-white border-b-2 border-border-default">
      <div className="flex items-center justify-between h-14 px-4 max-w-lg mx-auto">
        <div className="flex items-center gap-3">
          {showBack && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.back()}
              className="p-1 -ml-1"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          <h1 className="font-bold text-lg text-ink-primary truncate">
            {title}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {showNotification && (
            <Button variant="ghost" size="sm" className="p-1">
              <Bell className="h-5 w-5" />
            </Button>
          )}
          {rightAction}
        </div>
      </div>
    </header>
  )
}
