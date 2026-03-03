"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ClipboardList, BookOpen, FileText, BarChart2 } from "lucide-react"

const navItems = [
  { href: "/plan", label: "Rencana", icon: ClipboardList },
  { href: "/drill", label: "Latihan", icon: BookOpen },
  { href: "/review", label: "Review", icon: FileText },
  { href: "/analytics", label: "Analitik", icon: BarChart2 },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t-2 border-border-default">
      <div className="flex items-center justify-around h-16 mx-auto px-2">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/")
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 px-4 py-1.5 rounded-full transition-colors min-w-[64px] ${
                isActive
                  ? "bg-gaspol-primary/15 text-gaspol-primary"
                  : "text-ink-tertiary hover:text-ink-secondary"
              }`}
            >
              <item.icon
                className={`h-5 w-5 ${
                  isActive ? "stroke-[2.5px]" : "stroke-[1.5px]"
                }`}
              />
              <span
                className={`text-[11px] leading-none ${
                  isActive ? "font-semibold" : "font-medium"
                }`}
              >
                {item.label}
              </span>
            </Link>
          )
        })}
      </div>
      {/* Safe area for iOS */}
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  )
}
