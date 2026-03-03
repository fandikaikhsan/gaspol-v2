import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DrillPageClient } from "@/components/drill/DrillPageClient"

export const dynamic = "force-dynamic"

export default async function DrillPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const [
    { data: modules },
    { data: currentCycle },
    { data: moduleCompletions },
  ] = await Promise.all([
    supabase
      .from("modules")
      .select("*")
      .in("type", ["baseline", "drill"])
      .eq("status", "published")
      .order("created_at"),
    supabase
      .from("plan_cycles")
      .select("*, plan_tasks(*)")
      .eq("user_id", user.id)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("module_completions").select("*").eq("user_id", user.id),
  ])

  const requiredModuleIds =
    currentCycle?.plan_tasks
      ?.filter((t: { is_required: boolean }) => t.is_required)
      .map((t: { module_id: string }) => t.module_id) ?? []

  return (
    <DrillPageClient
      modules={modules ?? []}
      requiredModuleIds={requiredModuleIds}
      moduleCompletions={moduleCompletions ?? []}
      planTasks={currentCycle?.plan_tasks ?? []}
    />
  )
}
