import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import type { FinalizeModuleResponse, WeakSkill } from "@/types/database"

const finalizeModuleSchema = z.object({
  moduleId: z.string().uuid(),
  moduleType: z.enum(["baseline", "drill", "recycle"]),
})

const PASS_THRESHOLD = 0.7
const COVERAGE_THRESHOLD = 20

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const parsed = finalizeModuleSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const { moduleId, moduleType } = parsed.data

    // Fetch all attempts for this module
    const { data: attempts } = await supabase
      .from("attempts")
      .select("*")
      .eq("user_id", user.id)
      .eq("module_id", moduleId)

    if (!attempts || attempts.length === 0) {
      return NextResponse.json(
        { error: "No attempts found for this module" },
        { status: 400 },
      )
    }

    // Calculate score
    const totalQuestions = attempts.length
    const correctAnswers = attempts.filter(
      (a: { is_correct: boolean }) => a.is_correct,
    ).length
    const score = totalQuestions > 0 ? correctAnswers / totalQuestions : 0
    const passed = score >= PASS_THRESHOLD

    // Get unique micro_skill_ids from questions attempted
    const questionIds = [
      ...new Set(attempts.map((a: { question_id: string }) => a.question_id)),
    ]
    const { data: questions } = await supabase
      .from("questions")
      .select("id, micro_skill_id")
      .in("id", questionIds)

    const skillIds = [
      ...new Set(
        (questions ?? []).map(
          (q: { micro_skill_id: string }) => q.micro_skill_id,
        ),
      ),
    ]

    // Find weak skills (not covered)
    const weakSkills: WeakSkill[] = []
    if (skillIds.length > 0) {
      const { data: skillStates } = await supabase
        .from("user_skill_state")
        .select("*")
        .eq("user_id", user.id)
        .in("taxonomy_node_id", skillIds)

      // Get taxonomy info for names
      const { data: taxNodes } = await supabase
        .from("taxonomy_nodes")
        .select("id, name, parent_id")
        .in("id", skillIds)

      const nodeMap = new Map(
        (taxNodes ?? []).map(
          (n: { id: string; name: string; parent_id: string | null }) => [
            n.id,
            n,
          ],
        ),
      )

      for (const skillId of skillIds) {
        const state = (skillStates ?? []).find(
          (s: { taxonomy_node_id: string }) => s.taxonomy_node_id === skillId,
        )
        const points = state?.total_points ?? 0
        if (points < COVERAGE_THRESHOLD) {
          const node = nodeMap.get(skillId)
          weakSkills.push({
            skill_id: skillId,
            skill_name: node?.name ?? skillId,
            current_points: points,
            points_needed: COVERAGE_THRESHOLD - points,
            subtopic_id: node?.parent_id ?? "",
            topic_id: "",
          })
        }
      }
    }

    // Find material cards for weak skills
    const weakSkillIds = weakSkills.map((w) => w.skill_id)
    const materialCards: string[] = []
    if (weakSkillIds.length > 0) {
      const { data: cards } = await supabase
        .from("material_cards")
        .select("id")
        .in("micro_skill_id", weakSkillIds)
        .eq("status", "published")
      materialCards.push(...(cards ?? []).map((c: { id: string }) => c.id))
    }

    // Calculate total points earned in this module
    const totalPointsEarned = attempts.reduce(
      (sum: number, a: { points_awarded: number }) =>
        sum + (a.points_awarded ?? 0),
      0,
    )

    // Create module_completion record
    const { error: completionError } = await supabase
      .from("module_completions")
      .insert({
        user_id: user.id,
        module_id: moduleId,
        module_type: moduleType,
        score,
        passed,
        attempts_count: 1,
        total_questions: totalQuestions,
        correct_answers: correctAnswers,
        accuracy: score,
        total_points: totalPointsEarned,
        weak_skills: weakSkills,
      })

    if (completionError) {
      console.error("Module completion error:", completionError)
      return NextResponse.json(
        { error: "Failed to save completion" },
        { status: 500 },
      )
    }

    // If plan task module, update task status
    if (moduleType !== "baseline") {
      // Get the user's active cycle to scope the update
      const { data: userState } = await supabase
        .from("user_state")
        .select("current_cycle_id")
        .eq("user_id", user.id)
        .single()

      const updateQuery = supabase
        .from("plan_tasks")
        .update({
          status: passed ? "passed" : "failed",
          score,
          completed_at: new Date().toISOString(),
        })
        .eq("module_id", moduleId)
        .eq("user_id", user.id)

      // Scope to active cycle if available
      if (userState?.current_cycle_id) {
        await updateQuery.eq("cycle_id", userState.current_cycle_id)
      } else {
        await updateQuery
      }

      // Check if all required tasks in the cycle are complete
      if (userState?.current_cycle_id) {
        const { data: cycleTasks } = await supabase
          .from("plan_tasks")
          .select("status, is_required")
          .eq("cycle_id", userState.current_cycle_id)
          .eq("user_id", user.id)

        const requiredTasks = (cycleTasks ?? []).filter(
          (t: { is_required: boolean }) => t.is_required,
        )
        const allRequiredDone = requiredTasks.every(
          (t: { status: string }) =>
            t.status === "passed" || t.status === "failed",
        )
        const passedCount = requiredTasks.filter(
          (t: { status: string }) => t.status === "passed",
        ).length

        if (allRequiredDone) {
          await supabase
            .from("plan_cycles")
            .update({
              status: "completed",
              passed_tasks: passedCount,
              completed_at: new Date().toISOString(),
            })
            .eq("id", userState.current_cycle_id)
        }
      }
    }

    // Check if all baseline modules are complete
    if (moduleType === "baseline") {
      const { data: allBaseline } = await supabase
        .from("modules")
        .select("id")
        .eq("type", "baseline")

      if (allBaseline && allBaseline.length > 0) {
        const { data: completions } = await supabase
          .from("module_completions")
          .select("module_id")
          .eq("user_id", user.id)
          .in(
            "module_id",
            allBaseline.map((m: { id: string }) => m.id),
          )

        const completedIds = new Set(
          (completions ?? []).map((c: { module_id: string }) => c.module_id),
        )
        const allDone = allBaseline.every((m: { id: string }) =>
          completedIds.has(m.id),
        )

        // Don't transition phase here — let generate-plan set PLAN_ACTIVE
        // Phase stays BASELINE_ASSESSMENT_IN_PROGRESS until user clicks Generate Plan
      }
    }

    // Update recycle checkpoint if recycle module
    if (moduleType === "recycle") {
      const { data: checkpoint } = await supabase
        .from("recycle_checkpoints")
        .select("*")
        .eq("user_id", user.id)
        .eq("status", "in_progress")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle()

      if (checkpoint) {
        const completedIds = [
          ...(checkpoint.completed_module_ids ?? []),
          moduleId,
        ]
        const allRecycleDone =
          checkpoint.module_ids?.every((id: string) =>
            completedIds.includes(id),
          ) ?? false

        await supabase
          .from("recycle_checkpoints")
          .update({
            completed_module_ids: completedIds,
            status: allRecycleDone ? "completed" : "in_progress",
          })
          .eq("id", checkpoint.id)

        // If all recycle modules done, transition phase back to PLAN_ACTIVE for next cycle
        if (allRecycleDone) {
          await supabase
            .from("user_state")
            .update({ current_phase: "PLAN_ACTIVE" })
            .eq("user_id", user.id)
        }
      }
    }

    const response: FinalizeModuleResponse = {
      score,
      passed,
      weakSkills,
      materialCards,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Finalize module error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    )
  }
}
