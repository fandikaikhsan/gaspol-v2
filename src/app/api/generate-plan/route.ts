import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

const COVERAGE_THRESHOLD = 20
const TASKS_PER_CYCLE = 5

const generatePlanSchema = z
  .object({
    recycle: z.boolean().optional().default(false),
  })
  .optional()
  .default({ recycle: false })

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Parse and validate request body
    let recycle = false
    try {
      const body = await request.json()
      const parsed = generatePlanSchema.safeParse(body)
      if (parsed.success) {
        recycle = parsed.data.recycle
      }
    } catch {
      // No body or invalid JSON — default to normal plan
    }

    // Fetch user skill states with taxonomy names
    const { data: skillStates } = await supabase
      .from("user_skill_state")
      .select("*")
      .eq("user_id", user.id)

    if (!skillStates || skillStates.length === 0) {
      return NextResponse.json(
        { error: "No skill data available. Complete baseline first." },
        { status: 400 },
      )
    }

    // Identify weak skills (not covered)
    const weakSkills = skillStates
      .filter((s) => s.total_points < COVERAGE_THRESHOLD)
      .sort((a, b) => {
        // Lowest accuracy first, then lowest points
        const accA = a.accuracy ?? 0
        const accB = b.accuracy ?? 0
        if (accA !== accB) return accA - accB
        return a.total_points - b.total_points
      })

    if (weakSkills.length === 0) {
      return NextResponse.json(
        { error: "All skills are covered! Great job!" },
        { status: 400 },
      )
    }

    // Get top weak skill IDs for module matching
    const topWeakSkillIds = weakSkills
      .slice(0, TASKS_PER_CYCLE)
      .map((s) => s.taxonomy_node_id)

    // Find drill modules targeting these weak skills
    const { data: drillModules } = await supabase
      .from("modules")
      .select("id, topic_id")
      .eq("type", "drill")
      .eq("status", "published")

    // Match modules to weak skills via their topic_id
    // Get the parent chain for weak skills
    const { data: weakNodes } = await supabase
      .from("taxonomy_nodes")
      .select("id, parent_id")
      .in("id", topWeakSkillIds)

    const parentIds = [
      ...new Set(
        (weakNodes ?? [])
          .map((n: { parent_id: string | null }) => n.parent_id)
          .filter(Boolean),
      ),
    ]

    // Find modules that match these topic areas
    const matchedModuleIds: string[] = []
    for (const mod of drillModules ?? []) {
      if (mod.topic_id && parentIds.includes(mod.topic_id)) {
        matchedModuleIds.push(mod.id)
      }
    }

    // If not enough matched modules, pick any drill modules
    if (matchedModuleIds.length < TASKS_PER_CYCLE && drillModules) {
      for (const mod of drillModules) {
        if (
          !matchedModuleIds.includes(mod.id) &&
          matchedModuleIds.length < TASKS_PER_CYCLE
        ) {
          matchedModuleIds.push(mod.id)
        }
      }
    }

    const taskModuleIds = matchedModuleIds.slice(0, TASKS_PER_CYCLE)

    // Get next cycle_index
    const { data: lastCycle } = await supabase
      .from("plan_cycles")
      .select("cycle_index")
      .eq("user_id", user.id)
      .order("cycle_index", { ascending: false })
      .limit(1)
      .maybeSingle()

    const nextCycleIndex = (lastCycle?.cycle_index ?? 0) + 1

    // Create plan cycle
    const { data: cycle, error: cycleError } = await supabase
      .from("plan_cycles")
      .insert({
        user_id: user.id,
        cycle_index: nextCycleIndex,
        status: "active",
        task_count: taskModuleIds.length,
        completed_task_count: 0,
      })
      .select()
      .single()

    if (cycleError || !cycle) {
      console.error("Cycle create error:", cycleError)
      return NextResponse.json(
        { error: "Failed to create plan cycle" },
        { status: 500 },
      )
    }

    // Create plan tasks
    let createdTasks: Array<{
      id: string
      module_id: string
      status: string
      order_index: number
    }> = []
    if (taskModuleIds.length > 0) {
      const tasks = taskModuleIds.map((moduleId, index) => ({
        user_id: user.id,
        cycle_id: cycle.id,
        module_id: moduleId,
        status: "todo" as const,
        is_required: true,
        order_index: index,
        score: null,
        attempts: 0,
      }))

      const { data: insertedTasks, error: tasksError } = await supabase
        .from("plan_tasks")
        .insert(tasks)
        .select("id, module_id, status, order_index")

      if (tasksError) {
        console.error("Tasks create error:", tasksError)
      }
      createdTasks = insertedTasks ?? []
    }

    // Update user state
    const newPhase = recycle ? "RECYCLE_IN_PROGRESS" : "PLAN_ACTIVE"
    await supabase
      .from("user_state")
      .update({
        current_phase: newPhase,
        current_cycle_id: cycle.id,
      })
      .eq("user_id", user.id)

    // If recycle mode, create a recycle checkpoint
    if (recycle) {
      const coveredSkills = (skillStates ?? []).filter(
        (s) => s.total_points >= COVERAGE_THRESHOLD,
      ).length
      const totalSkills = (skillStates ?? []).length

      await supabase.from("recycle_checkpoints").insert({
        user_id: user.id,
        cycle_id: cycle.id,
        module_ids: taskModuleIds,
        completed_module_ids: [],
        status: "in_progress",
        covered_skills: coveredSkills,
        total_skills: totalSkills,
        still_weak: weakSkills.map((s) => s.taxonomy_node_id),
      })
    }

    return NextResponse.json({
      cycleId: cycle.id,
      cycle,
      tasks: createdTasks,
      taskCount: taskModuleIds.length,
      weakSkillCount: weakSkills.length,
    })
  } catch (error) {
    console.error("Generate plan error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    )
  }
}
