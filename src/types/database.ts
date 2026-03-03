// Gaspol Database Types
// Auto-generated types will be placed here after `supabase gen types`
// For now, define manual interfaces matching schema

export type UserRole = "student" | "admin"

export type UserPhase =
  | "ONBOARDING"
  | "BASELINE_ASSESSMENT_IN_PROGRESS"
  | "PLAN_ACTIVE"
  | "RECYCLE_IN_PROGRESS"

export type QuestionFormat = "MCQ5" | "MCQ4" | "MCK" | "TF" | "FILL"

export type DifficultyLevel = "L1" | "L2" | "L3"

export type ModuleType = "baseline" | "drill" | "recycle"

export type TaskStatus = "todo" | "in_progress" | "passed" | "failed"

export type CheckpointStatus =
  | "locked"
  | "unlocked"
  | "in_progress"
  | "completed"

export type CycleStatus = "active" | "completed" | "abandoned"

export interface Profile {
  id: string
  display_name: string | null
  role: UserRole
  exam_type: string | null
  exam_date: string | null
  package_days: number | null
  time_budget_min: number | null
  target_university: string | null
  target_major: string | null
  target_score: number | null
  total_points: number
  streak_days: number
  last_active_date: string | null
  created_at: string
  updated_at: string
}

export interface UserState {
  user_id: string
  current_phase: UserPhase
  current_exam_id: string | null
  current_cycle_id: string | null
  current_checkpoint_id: string | null
  updated_at: string
}

export interface Exam {
  id: string
  name: string
  code: string
  exam_type: string | null
  year: number | null
  description: string | null
  structure_metadata: Record<string, unknown> | null
  construct_profile: Record<string, unknown> | null
  error_patterns: Record<string, unknown> | null
  default_exam_date: string | null
  exam_date_source: string | null
  status: string
  created_at: string
  updated_at: string
}

export interface TaxonomyNode {
  id: string
  exam_id: string
  parent_id: string | null
  level: number
  name: string
  code: string | null
  description: string | null
  cognitive_level: string | null
  construct_weights: Record<string, number> | null
  expected_time_sec: number | null
  has_material_card: boolean
  sort_order: number | null
  created_at: string
}

export interface Question {
  id: string
  exam_id: string
  micro_skill_id: string
  format: QuestionFormat
  status: string
  difficulty_level: DifficultyLevel
  point_value: number
  question_text: string
  options: QuestionOption[] | null
  correct_answer: CorrectAnswer
  explanation: QuestionExplanation | null
  construct_weights: Record<string, number> | null
  expected_time_sec: number
  cognitive_level: string | null
  created_at: string
  updated_at: string
}

export interface QuestionOption {
  id: string
  text: string
  label?: string
}

export interface CorrectAnswer {
  value: string | string[] | number | boolean
  type?: string
}

export interface QuestionExplanation {
  text: string
  steps?: string[]
}

export interface MaterialCard {
  id: string
  exam_id: string
  micro_skill_id: string
  core_idea: string
  facts: string[] | null
  common_mistakes: string[] | null
  examples: MaterialCardExample[] | null
  status: string
  created_at: string
  updated_at: string
}

export interface MaterialCardExample {
  problem: string
  solution: string
  explanation?: string
}

export interface Module {
  id: string
  exam_id: string
  title: string
  description: string | null
  topic_id: string | null
  focus_skill_id: string | null
  type: ModuleType
  question_count: number | null
  estimated_time_min: number | null
  pass_threshold: number
  status: string
  created_at: string
  updated_at: string
}

export interface ModuleQuestion {
  module_id: string
  question_id: string
  order_index: number
}

export interface CampusScore {
  id: string
  university_name: string
  major_name: string
  min_score: number | null
  avg_score: number | null
  max_score: number | null
  score_breakdown: Record<string, number> | null
  year: number | null
  quota: number | null
  competition_ratio: number | null
  tags: string[] | null
  source_url: string | null
  is_verified: boolean
  created_at: string
  updated_at: string
}

export interface UserSkillState {
  user_id: string
  taxonomy_node_id: string
  total_points: number
  is_covered: boolean
  accuracy: number | null
  speed_avg: number | null
  attempts_count: number
  correct_count: number
  l1_correct: number
  l2_correct: number
  l3_correct: number
  last_difficulty: string | null
  last_seen_at: string | null
  updated_at: string
}

export interface Attempt {
  id: string
  user_id: string
  question_id: string
  module_id: string | null
  module_type: string | null
  user_answer: unknown
  is_correct: boolean
  time_spent_sec: number
  difficulty_level: DifficultyLevel
  points_awarded: number
  created_at: string
}

export interface ModuleCompletion {
  id: string
  user_id: string
  module_id: string
  module_type: string | null
  total_questions: number | null
  correct_answers: number | null
  accuracy: number | null
  total_points: number | null
  score: number
  passed: boolean
  attempts_count: number
  weak_skills: WeakSkill[] | null
  completed_at: string
}

export interface AnalyticsSnapshot {
  id: string
  user_id: string
  scope: string | null
  snapshot_type: string | null
  readiness: number
  total_points: number | null
  total_skills: number | null
  covered_skills: number | null
  coverage_percent: number | null
  overall_accuracy: number | null
  target_campus_score: number | null
  readiness_vs_target: number | null
  constructs: Record<string, number> | null
  coverage: CoverageData | null
  weak_skills: WeakSkill[] | null
  error_patterns: ErrorPattern[] | null
  created_at: string
}

export interface CoverageData {
  by_topic: TopicCoverage[]
  by_subtopic: SubtopicCoverage[]
  total_microskills: number
  covered_microskills: number
  uncovered_microskills: number
  total_points_earned: number
}

export interface TopicCoverage {
  topic_id: string
  topic_name: string
  total_skills: number
  covered_skills: number
}

export interface SubtopicCoverage {
  subtopic_id: string
  subtopic_name: string
  total_skills: number
  covered_skills: number
}

export interface WeakSkill {
  skill_id: string
  skill_name: string
  current_points: number
  points_needed: number
  subtopic_id: string
  topic_id: string
}

export interface ErrorPattern {
  tag_id: string
  tag_name: string
  count: number
  category: string
  remediation_hint: string | null
}

export interface PlanCycle {
  id: string
  user_id: string
  cycle_index: number
  status: CycleStatus
  task_count: number
  completed_task_count: number
  passed_tasks: number
  weak_skills: WeakSkill[] | null
  created_at: string
  completed_at: string | null
  updated_at: string
}

export interface PlanTask {
  id: string
  cycle_id: string
  user_id: string
  module_id: string
  skill_id: string | null
  priority: string | null
  status: TaskStatus
  is_required: boolean
  order_index: number | null
  score: number | null
  attempts: number
  created_at: string
  completed_at: string | null
  updated_at: string
  // Joined fields
  module?: Module
}

export interface RecycleCheckpoint {
  id: string
  user_id: string
  cycle_id: string | null
  status: CheckpointStatus
  covered_skills: number | null
  total_skills: number | null
  still_weak: WeakSkill[] | null
  module_ids: string[] | null
  completed_module_ids: string[]
  created_at: string
}

export interface AiRun {
  id: string
  run_type: string
  user_id: string | null
  model: string | null
  input_data: Record<string, unknown> | null
  output_data: Record<string, unknown> | null
  prompt_tokens: number | null
  completion_tokens: number | null
  total_tokens: number | null
  cost_usd: number | null
  status: string
  reviewed_by: string | null
  reviewed_at: string | null
  rejection_reason: string | null
  latency_ms: number | null
  created_at: string
}

// API Types
export interface SubmitAttemptRequest {
  questionId: string
  moduleId: string
  moduleType: ModuleType
  userAnswer: unknown
  timeSpent: number
}

export interface SubmitAttemptResponse {
  isCorrect: boolean
  pointsAwarded: number
  skillCovered: boolean
  correctAnswer: CorrectAnswer
  explanation: QuestionExplanation | null
}

export interface FinalizeModuleRequest {
  moduleId: string
  moduleType: ModuleType
}

export interface FinalizeModuleResponse {
  score: number
  passed: boolean
  weakSkills: WeakSkill[]
  materialCards: string[]
}

export interface ModuleResult {
  score: number
  passed: boolean
  totalQuestions: number
  correctAnswers: number
  pointsEarned: number
  weakSkills: WeakSkill[]
  materialCardsToReview: string[]
}
