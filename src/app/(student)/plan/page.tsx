import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PlanPageClient } from "@/components/plan/PlanPageClient"

export const dynamic = "force-dynamic"

export default async function PlanPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const [
    { data: profile },
    { data: userState },
    { data: baselineModules },
    { data: currentCycle },
    { data: latestSnapshot },
    { data: moduleCompletions },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("user_state").select("*").eq("user_id", user.id).single(),
    supabase
      .from("modules")
      .select("*")
      .eq("type", "baseline")
      .eq("status", "published")
      .order("created_at"),
    supabase
      .from("plan_cycles")
      .select("*, plan_tasks(*, module:modules(*))")
      .eq("user_id", user.id)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("analytics_snapshots")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("module_completions").select("*").eq("user_id", user.id),
  ])

  // Get recycle checkpoint if exists
  const { data: recycleCheckpoint } = currentCycle
    ? await supabase
        .from("recycle_checkpoints")
        .select("*")
        .eq("user_id", user.id)
        .eq("cycle_id", currentCycle.id)
        .maybeSingle()
    : { data: null }

  return (
    <PlanPageClient
      profile={profile}
      userState={userState}
      baselineModules={baselineModules ?? []}
      currentCycle={currentCycle}
      recycleCheckpoint={recycleCheckpoint}
      latestSnapshot={latestSnapshot}
      moduleCompletions={moduleCompletions ?? []}
    />
  )
}
