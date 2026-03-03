import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ReviewPageClient } from "@/components/review/ReviewPageClient"

export const dynamic = "force-dynamic"

export default async function ReviewPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  // Get taxonomy nodes (levels 3, 4, 5) with user skill states
  const [
    { data: taxonomyNodes },
    { data: userSkillStates },
    { data: materialCards },
  ] = await Promise.all([
    supabase
      .from("taxonomy_nodes")
      .select("*")
      .in("level", [3, 4, 5])
      .order("level")
      .order("name"),
    supabase.from("user_skill_state").select("*").eq("user_id", user.id),
    supabase
      .from("material_cards")
      .select("id, micro_skill_id")
      .eq("status", "published"),
  ])

  return (
    <ReviewPageClient
      taxonomyNodes={taxonomyNodes ?? []}
      userSkillStates={userSkillStates ?? []}
      materialCardIds={(materialCards ?? []).map((mc) => mc.micro_skill_id)}
    />
  )
}
