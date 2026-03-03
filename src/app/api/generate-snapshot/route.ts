import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"
import type {
  CoverageData,
  TopicCoverage,
  SubtopicCoverage,
  WeakSkill,
} from "@/types/database"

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

    // Fetch all user skill states
    const { data: skillStates } = await supabase
      .from("user_skill_state")
      .select("*")
      .eq("user_id", user.id)

    if (!skillStates || skillStates.length === 0) {
      return NextResponse.json(
        { error: "No skill data available" },
        { status: 400 },
      )
    }

    // Fetch taxonomy for hierarchy
    const { data: taxonomyNodes } = await supabase
      .from("taxonomy_nodes")
      .select("id, name, level, parent_id")
      .in("level", [3, 4, 5])

    const nodes = taxonomyNodes ?? []
    const nodeMap = new Map(nodes.map((n) => [n.id, n]))
    const level3 = nodes.filter((n) => n.level === 3)
    const level4 = nodes.filter((n) => n.level === 4)
    const level5 = nodes.filter((n) => n.level === 5)

    // Skill state lookup
    const skillMap = new Map(skillStates.map((s) => [s.taxonomy_node_id, s]))

    // Calculate coverage by topic (level 3)
    const byTopic: TopicCoverage[] = level3.map((topic) => {
      const childSubtopics = level4.filter((s) => s.parent_id === topic.id)
      const childSkills = level5.filter((ms) =>
        childSubtopics.some((st) => st.id === ms.parent_id),
      )
      const covered = childSkills.filter((ms) => {
        const state = skillMap.get(ms.id)
        return state && state.total_points >= COVERAGE_THRESHOLD
      }).length
      return {
        topic_id: topic.id,
        topic_name: topic.name,
        total_skills: childSkills.length,
        covered_skills: covered,
      }
    })

    // Coverage by subtopic (level 4)
    const bySubtopic: SubtopicCoverage[] = level4.map((st) => {
      const childSkills = level5.filter((ms) => ms.parent_id === st.id)
      const covered = childSkills.filter((ms) => {
        const state = skillMap.get(ms.id)
        return state && state.total_points >= COVERAGE_THRESHOLD
      }).length
      return {
        subtopic_id: st.id,
        subtopic_name: st.name,
        total_skills: childSkills.length,
        covered_skills: covered,
      }
    })

    // Totals
    const totalMicroskills = level5.length
    const coveredMicroskills = level5.filter((ms) => {
      const state = skillMap.get(ms.id)
      return state && state.total_points >= COVERAGE_THRESHOLD
    }).length
    const totalPointsEarned = skillStates.reduce(
      (sum, s) => sum + s.total_points,
      0,
    )

    const coverage: CoverageData = {
      by_topic: byTopic,
      by_subtopic: bySubtopic,
      total_microskills: totalMicroskills,
      covered_microskills: coveredMicroskills,
      uncovered_microskills: totalMicroskills - coveredMicroskills,
      total_points_earned: totalPointsEarned,
    }

    // Readiness: 70% coverage + 30% accuracy-progress
    const coverageRatio =
      totalMicroskills > 0 ? coveredMicroskills / totalMicroskills : 0
    const totalAttempts = skillStates.reduce(
      (sum, s) => sum + s.attempts_count,
      0,
    )
    const totalCorrect = skillStates.reduce(
      (sum, s) => sum + s.correct_count,
      0,
    )
    const overallAccuracy = totalAttempts > 0 ? totalCorrect / totalAttempts : 0
    const readiness = 0.7 * coverageRatio + 0.3 * overallAccuracy

    // Construct scores from RPC
    let constructs: Record<string, number> | null = null
    const { data: constructResult } = await supabase.rpc(
      "get_construct_scores",
      { p_user_id: user.id },
    )
    if (constructResult && Array.isArray(constructResult)) {
      constructs = {}
      for (const c of constructResult) {
        if (c.construct_name && c.avg_accuracy != null) {
          constructs[c.construct_name.toLowerCase()] = c.avg_accuracy
        }
      }
    }

    // Weak skills
    const weakSkills: WeakSkill[] = skillStates
      .filter((s) => s.total_points < COVERAGE_THRESHOLD)
      .sort((a, b) => a.total_points - b.total_points)
      .slice(0, 10)
      .map((s) => {
        const node = nodeMap.get(s.taxonomy_node_id)
        const parentNode = node?.parent_id ? nodeMap.get(node.parent_id) : null
        return {
          skill_id: s.taxonomy_node_id,
          skill_name: node?.name ?? s.taxonomy_node_id,
          current_points: s.total_points,
          points_needed: COVERAGE_THRESHOLD - s.total_points,
          subtopic_id: node?.parent_id ?? "",
          topic_id: parentNode?.parent_id ?? "",
        }
      })

    // Target campus score (if profile has target_university)
    const { data: profile } = await supabase
      .from("profiles")
      .select("target_university")
      .eq("id", user.id)
      .single()

    let targetCampusScore: number | null = null
    if (profile?.target_university) {
      const { data: campusScore } = await supabase
        .from("campus_scores")
        .select("min_score")
        .eq("university_name", profile.target_university)
        .limit(1)
        .maybeSingle()
      targetCampusScore = campusScore?.min_score ?? null
    }

    // Scale readiness to percentage (0-100) for meaningful comparison with campus scores
    const readinessPercent = readiness * 100
    const readinessVsTarget =
      targetCampusScore != null ? readinessPercent - targetCampusScore : null

    // Create snapshot
    const { data: snapshot, error: snapshotError } = await supabase
      .from("analytics_snapshots")
      .insert({
        user_id: user.id,
        scope: "full",
        snapshot_type: "auto",
        readiness,
        target_campus_score: targetCampusScore,
        readiness_vs_target: readinessVsTarget,
        constructs,
        coverage,
        weak_skills: weakSkills,
        error_patterns: null,
        total_points: totalPointsEarned,
        total_skills: totalMicroskills,
        covered_skills: coveredMicroskills,
        coverage_percent: coverageRatio * 100,
        overall_accuracy: overallAccuracy,
      })
      .select()
      .single()

    if (snapshotError) {
      console.error("Snapshot error:", snapshotError)
      return NextResponse.json(
        { error: "Failed to create snapshot" },
        { status: 500 },
      )
    }

    return NextResponse.json({ snapshot })
  } catch (error) {
    console.error("Generate snapshot error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    )
  }
}
