import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { MaterialCardView } from "@/components/review/MaterialCardView"

export const dynamic = "force-dynamic"

interface ReviewSkillPageProps {
  params: Promise<{ skillId: string }>
}

export default async function ReviewSkillPage({
  params,
}: ReviewSkillPageProps) {
  const { skillId } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const [{ data: materialCard }, { data: skillState }, { data: taxonomyNode }] =
    await Promise.all([
      supabase
        .from("material_cards")
        .select("*")
        .eq("micro_skill_id", skillId)
        .maybeSingle(),
      supabase
        .from("user_skill_state")
        .select("*")
        .eq("user_id", user.id)
        .eq("taxonomy_node_id", skillId)
        .maybeSingle(),
      supabase.from("taxonomy_nodes").select("*").eq("id", skillId).single(),
    ])

  if (!taxonomyNode) redirect("/review")

  return (
    <MaterialCardView
      materialCard={materialCard ?? null}
      skillState={skillState}
      taxonomyNode={taxonomyNode}
    />
  )
}
