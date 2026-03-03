import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { QuestionRunner } from "@/components/assessment/QuestionRunner"

export const dynamic = "force-dynamic"

interface DrillModulePageProps {
  params: Promise<{ moduleId: string }>
}

export default async function DrillModulePage({
  params,
}: DrillModulePageProps) {
  const { moduleId } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const { data: moduleData } = await supabase
    .from("modules")
    .select("*")
    .eq("id", moduleId)
    .single()

  if (!moduleData) redirect("/drill")

  const { data: moduleQuestions } = await supabase
    .from("module_questions")
    .select("*, question:questions(*)")
    .eq("module_id", moduleId)
    .order("order_index")

  const questions =
    moduleQuestions?.map((mq) => mq.question).filter(Boolean) ?? []

  return (
    <div className="min-h-screen bg-background">
      <QuestionRunner
        questions={questions}
        moduleId={moduleId}
        moduleType={moduleData.type}
        passThreshold={moduleData.pass_threshold ?? 0.7}
        moduleTitle={moduleData.title}
      />
    </div>
  )
}
