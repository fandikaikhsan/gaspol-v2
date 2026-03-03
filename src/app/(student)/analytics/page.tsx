import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AnalyticsPageClient } from "@/components/analytics/AnalyticsPageClient"

export const dynamic = "force-dynamic"

export default async function AnalyticsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const [
    { data: latestSnapshot },
    { data: profile },
    { data: userSkillStates },
    { data: taxonomyNodes },
  ] = await Promise.all([
    supabase
      .from("analytics_snapshots")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("user_skill_state").select("*").eq("user_id", user.id),
    supabase.from("taxonomy_nodes").select("*").in("level", [3, 4, 5]),
  ])

  return (
    <AnalyticsPageClient
      snapshot={latestSnapshot}
      profile={profile}
      userSkillStates={userSkillStates ?? []}
      taxonomyNodes={taxonomyNodes ?? []}
    />
  )
}
