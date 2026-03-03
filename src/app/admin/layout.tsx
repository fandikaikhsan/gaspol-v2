import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { SideNav } from "@/components/navigation/SideNav"

export const dynamic = "force-dynamic"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (profile?.role !== "admin") redirect("/plan")

  return (
    <div className="flex min-h-screen bg-surface-primary">
      <SideNav />
      <main className="flex-1 min-w-0 p-8 overflow-y-auto">{children}</main>
    </div>
  )
}
