import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import type {
  SubmitAttemptResponse,
  CorrectAnswer,
  QuestionExplanation,
} from "@/types/database"

const submitAttemptSchema = z.object({
  questionId: z.string().uuid(),
  moduleId: z.string().uuid(),
  moduleType: z.enum(["baseline", "drill", "recycle"]),
  userAnswer: z.unknown(),
  timeSpent: z.number().positive(),
})

const DIFFICULTY_POINTS: Record<string, number> = { L1: 1, L2: 2, L3: 5 }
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
    const parsed = submitAttemptSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const { questionId, moduleId, moduleType, userAnswer, timeSpent } =
      parsed.data

    // Fetch the question
    const { data: question, error: qError } = await supabase
      .from("questions")
      .select(
        "id, micro_skill_id, difficulty_level, point_value, correct_answer, explanation",
      )
      .eq("id", questionId)
      .single()

    if (qError || !question) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 })
    }

    // Determine correctness
    const correctAnswer = question.correct_answer as { value: unknown }
    const isCorrect = String(userAnswer) === String(correctAnswer.value)
    const pointsAwarded = isCorrect
      ? (DIFFICULTY_POINTS[question.difficulty_level] ?? 0)
      : 0

    // Insert attempt
    const { error: attemptError } = await supabase.from("attempts").insert({
      user_id: user.id,
      question_id: questionId,
      module_id: moduleId,
      module_type: moduleType,
      user_answer: userAnswer,
      is_correct: isCorrect,
      time_spent_sec: timeSpent,
      difficulty_level: question.difficulty_level,
      points_awarded: pointsAwarded,
    })

    if (attemptError) {
      console.error("Attempt insert error:", attemptError)
      return NextResponse.json(
        { error: "Failed to save attempt" },
        { status: 500 },
      )
    }

    // Use RPC to upsert skill state
    await supabase.rpc("upsert_skill_state", {
      p_user_id: user.id,
      p_skill_id: question.micro_skill_id,
      p_is_correct: isCorrect,
      p_difficulty: question.difficulty_level,
      p_points: DIFFICULTY_POINTS[question.difficulty_level] ?? 0,
      p_time_sec: timeSpent,
    })

    // Update profile total_points
    if (pointsAwarded > 0) {
      await supabase.rpc("increment_profile_points", {
        p_user_id: user.id,
        p_points: pointsAwarded,
      })
    }

    // Check if skill is now covered
    const { data: skillState } = await supabase
      .from("user_skill_state")
      .select("total_points")
      .eq("user_id", user.id)
      .eq("taxonomy_node_id", question.micro_skill_id)
      .maybeSingle()

    const skillCovered = (skillState?.total_points ?? 0) >= COVERAGE_THRESHOLD

    const response: SubmitAttemptResponse = {
      isCorrect,
      pointsAwarded,
      skillCovered,
      correctAnswer: question.correct_answer as CorrectAnswer,
      explanation: question.explanation as QuestionExplanation | null,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Submit attempt error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    )
  }
}
