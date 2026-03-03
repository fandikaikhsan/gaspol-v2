"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  BookOpen,
  Layers,
  FileQuestion,
  Package,
  FileText,
  LogOut,
  ChevronLeft,
  GraduationCap,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState } from "react"

const sideNavItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/exams", label: "Ujian", icon: BookOpen },
  { href: "/admin/taxonomy", label: "Taksonomi", icon: Layers },
  { href: "/admin/questions", label: "Soal", icon: FileQuestion },
  { href: "/admin/modules", label: "Modul", icon: Package },
  { href: "/admin/materials", label: "Materi", icon: FileText },
]

export function SideNav() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [collapsed, setCollapsed] = useState(false)

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  return (
    <aside
      className={`${
        collapsed ? "w-[72px]" : "w-60"
      } min-h-screen bg-white border-r-2 border-border-default flex flex-col transition-all duration-200`}
    >
      {/* Logo */}
      <div className="p-4 border-b-2 border-border-default">
        <Link href="/admin" className="flex items-center gap-2">
          <div className="w-9 h-9 bg-gaspol-primary rounded-xl border-2 border-ink-primary flex items-center justify-center shrink-0">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          {!collapsed && (
            <span className="font-bold text-lg text-ink-primary whitespace-nowrap">
              Gaspol Admin
            </span>
          )}
        </Link>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 p-3 space-y-1">
        {sideNavItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 ${
                isActive
                  ? "bg-gaspol-primary text-white font-semibold shadow-card border-2 border-ink-primary"
                  : "text-ink-secondary hover:bg-surface-cream hover:text-ink-primary border-2 border-transparent"
              }`}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span className="text-sm">{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t-2 border-border-default space-y-1">
        <Link
          href="/plan"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-ink-secondary hover:bg-surface-cream hover:text-ink-primary transition-colors text-sm"
        >
          <ChevronLeft className="h-5 w-5 shrink-0" />
          {!collapsed && <span>Ke Halaman Siswa</span>}
        </Link>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-error hover:bg-error/10 transition-colors text-sm w-full text-left"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!collapsed && <span>Keluar</span>}
        </button>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center w-full py-1.5 rounded-xl text-ink-tertiary hover:text-ink-primary hover:bg-surface-cream transition-colors text-xs"
        >
          {collapsed ? "»" : "«"}
        </button>
      </div>
    </aside>
  )
}
