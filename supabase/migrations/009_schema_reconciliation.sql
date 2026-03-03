-- Migration 009: Schema Reconciliation
-- Aligns database columns with TypeScript types in src/types/database.ts
-- This migration renames columns, adds missing columns, and updates
-- RPC functions, views, and triggers to match the application layer.

-- ============================================================
-- 1. TAXONOMY_NODES: rename label → name
-- ============================================================
ALTER TABLE taxonomy_nodes RENAME COLUMN label TO name;
-- Keep 'code' and 'sort_order' columns (extra, not harmful)

-- ============================================================
-- 2. QUESTIONS: rename columns to match TypeScript Question type
-- ============================================================

-- Drop the generated column first (references 'difficulty')
ALTER TABLE questions DROP COLUMN point_value;

-- Rename columns
ALTER TABLE questions RENAME COLUMN skill_id TO micro_skill_id;
ALTER TABLE questions RENAME COLUMN difficulty TO difficulty_level;
ALTER TABLE questions RENAME COLUMN stem_text TO question_text;

-- Change correct_option from TEXT to JSONB (correct_answer)
ALTER TABLE questions ADD COLUMN correct_answer JSONB;
UPDATE questions SET correct_answer = jsonb_build_object('value', correct_option) WHERE correct_option IS NOT NULL;
ALTER TABLE questions DROP COLUMN correct_option;

-- Change explanation from TEXT to JSONB
ALTER TABLE questions ADD COLUMN explanation_json JSONB;
UPDATE questions SET explanation_json = jsonb_build_object('text', explanation) WHERE explanation IS NOT NULL;
ALTER TABLE questions DROP COLUMN explanation;
ALTER TABLE questions RENAME COLUMN explanation_json TO explanation;

-- Add expected_time_sec NOT NULL default
ALTER TABLE questions ALTER COLUMN expected_time_sec SET NOT NULL;
ALTER TABLE questions ALTER COLUMN expected_time_sec SET DEFAULT 30;

-- Recreate point_value generated column with new column name
ALTER TABLE questions ADD COLUMN point_value INTEGER GENERATED ALWAYS AS (
  CASE difficulty_level
    WHEN 'L1' THEN 1
    WHEN 'L2' THEN 2
    WHEN 'L3' THEN 5
  END
) STORED;

-- ============================================================
-- 3. MODULES: rename module_type → type
-- ============================================================
ALTER TABLE modules RENAME COLUMN module_type TO type;

-- ============================================================
-- 4. MATERIAL_CARDS: restructure for single-card-per-skill model
-- ============================================================
ALTER TABLE material_cards RENAME COLUMN skill_id TO micro_skill_id;

-- Add core_idea column (replaces content for the primary card)
ALTER TABLE material_cards ADD COLUMN core_idea TEXT NOT NULL DEFAULT '';
-- Migrate existing content → core_idea
UPDATE material_cards SET core_idea = COALESCE(content, '') WHERE card_type = 'core_idea' OR content IS NOT NULL;

-- Drop old columns (title, card_type, content, sort_order)
ALTER TABLE material_cards DROP COLUMN IF EXISTS title;
ALTER TABLE material_cards DROP COLUMN IF EXISTS card_type;
ALTER TABLE material_cards DROP COLUMN IF EXISTS content;
ALTER TABLE material_cards DROP COLUMN IF EXISTS sort_order;

-- ============================================================
-- 5. USER_SKILL_STATE: rename columns
-- ============================================================
ALTER TABLE user_skill_state RENAME COLUMN skill_id TO taxonomy_node_id;
ALTER TABLE user_skill_state RENAME COLUMN total_attempts TO attempts_count;
ALTER TABLE user_skill_state RENAME COLUMN correct_attempts TO correct_count;
ALTER TABLE user_skill_state RENAME COLUMN avg_time_sec TO speed_avg;

-- ============================================================
-- 6. ATTEMPTS: rename columns, adjust types
-- ============================================================
ALTER TABLE attempts RENAME COLUMN difficulty TO difficulty_level;
ALTER TABLE attempts RENAME COLUMN points_earned TO points_awarded;

-- Change selected_option TEXT → user_answer JSONB
ALTER TABLE attempts ADD COLUMN user_answer JSONB;
UPDATE attempts SET user_answer = to_jsonb(selected_option) WHERE selected_option IS NOT NULL;
ALTER TABLE attempts DROP COLUMN selected_option;

-- Change response_time_ms → time_spent_sec (convert ms to sec)
ALTER TABLE attempts ADD COLUMN time_spent_sec FLOAT;
UPDATE attempts SET time_spent_sec = COALESCE(response_time_ms::FLOAT / 1000.0, 0);
ALTER TABLE attempts DROP COLUMN response_time_ms;

-- Add module_type column
ALTER TABLE attempts ADD COLUMN module_type TEXT;

-- ============================================================
-- 7. MODULE_COMPLETIONS: align with TypeScript ModuleCompletion
-- ============================================================
-- Add score (maps from accuracy)
ALTER TABLE module_completions ADD COLUMN score FLOAT NOT NULL DEFAULT 0;
UPDATE module_completions SET score = COALESCE(accuracy, 0);

-- Add module_type
ALTER TABLE module_completions ADD COLUMN module_type TEXT;

-- Rename attempt_number → attempts_count
ALTER TABLE module_completions RENAME COLUMN attempt_number TO attempts_count;

-- Keep total_questions, correct_answers, accuracy, total_points as extra info

-- ============================================================
-- 8. PLAN_CYCLES: rename columns
-- ============================================================
ALTER TABLE plan_cycles RENAME COLUMN cycle_number TO cycle_index;
ALTER TABLE plan_cycles RENAME COLUMN total_tasks TO task_count;
ALTER TABLE plan_cycles RENAME COLUMN completed_tasks TO completed_task_count;
-- Keep passed_tasks, weak_skills as extra

-- ============================================================
-- 9. PLAN_TASKS: rename and add columns
-- ============================================================
ALTER TABLE plan_tasks RENAME COLUMN sort_order TO order_index;
ALTER TABLE plan_tasks ADD COLUMN is_required BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE plan_tasks ADD COLUMN score FLOAT;
ALTER TABLE plan_tasks ADD COLUMN attempts INTEGER NOT NULL DEFAULT 0;

-- Drop old accuracy/points_earned (replaced by score/attempts)
ALTER TABLE plan_tasks DROP COLUMN IF EXISTS accuracy;
ALTER TABLE plan_tasks DROP COLUMN IF EXISTS points_earned;

-- ============================================================
-- 10. ANALYTICS_SNAPSHOTS: add missing columns, rename
-- ============================================================
ALTER TABLE analytics_snapshots RENAME COLUMN coverage_data TO coverage;
ALTER TABLE analytics_snapshots ADD COLUMN scope TEXT NOT NULL DEFAULT 'full';
ALTER TABLE analytics_snapshots ADD COLUMN target_campus_score FLOAT;
ALTER TABLE analytics_snapshots ADD COLUMN readiness_vs_target FLOAT;
-- Keep total_points, total_skills, covered_skills, coverage_percent, overall_accuracy as extra

-- ============================================================
-- 11. CAMPUS_SCORES: rename columns, add new
-- ============================================================
ALTER TABLE campus_scores RENAME COLUMN campus_name TO university_name;
ALTER TABLE campus_scores RENAME COLUMN program_name TO major_name;
ALTER TABLE campus_scores ADD COLUMN score_breakdown JSONB;
ALTER TABLE campus_scores ADD COLUMN source_url TEXT;
ALTER TABLE campus_scores ADD COLUMN is_verified BOOLEAN NOT NULL DEFAULT FALSE;
-- Keep avg_score, max_score, quota, competition_ratio, tags as extra

-- ============================================================
-- 12. USER_STATE: update phase CHECK constraint
-- ============================================================
ALTER TABLE user_state DROP CONSTRAINT IF EXISTS user_state_current_phase_check;
ALTER TABLE user_state ADD CONSTRAINT user_state_current_phase_check
  CHECK (current_phase IN (
    'ONBOARDING',
    'BASELINE_ASSESSMENT_IN_PROGRESS',
    'PLAN_ACTIVE',
    'RECYCLE_IN_PROGRESS'
  ));
-- Migrate existing data
UPDATE user_state SET current_phase = 'BASELINE_ASSESSMENT_IN_PROGRESS' WHERE current_phase = 'BASELINE_TEST';
UPDATE user_state SET current_phase = 'PLAN_ACTIVE' WHERE current_phase IN ('INITIAL_PLAN', 'ACTIVE_LEARNING');
UPDATE user_state SET current_phase = 'RECYCLE_IN_PROGRESS' WHERE current_phase = 'RECYCLE_CHECK';

-- ============================================================
-- 13. UPDATE RPC FUNCTIONS (reference new column names)
-- ============================================================

-- get_user_readiness: uses user_skill_state columns
CREATE OR REPLACE FUNCTION get_user_readiness(p_user_id UUID)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_skills', COUNT(*),
    'covered_skills', COUNT(*) FILTER (WHERE is_covered = TRUE),
    'total_points', COALESCE(SUM(total_points), 0),
    'overall_accuracy', COALESCE(AVG(accuracy) FILTER (WHERE attempts_count > 0), 0),
    'coverage_percent', CASE 
      WHEN COUNT(*) > 0 
      THEN ROUND((COUNT(*) FILTER (WHERE is_covered = TRUE)::NUMERIC / COUNT(*)::NUMERIC) * 100, 1)
      ELSE 0 
    END
  ) INTO result
  FROM user_skill_state
  WHERE user_id = p_user_id;
  
  RETURN COALESCE(result, '{"total_skills":0,"covered_skills":0,"total_points":0,"overall_accuracy":0,"coverage_percent":0}'::JSON);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- get_weak_skills: uses taxonomy_node_id, name
CREATE OR REPLACE FUNCTION get_weak_skills(
  p_user_id UUID,
  p_limit INTEGER DEFAULT 10
)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_agg(row_to_json(weak))
  INTO result
  FROM (
    SELECT 
      uss.taxonomy_node_id AS skill_id,
      tn.name AS skill_name,
      tn.parent_id,
      uss.total_points,
      uss.accuracy,
      uss.attempts_count,
      (20 - uss.total_points) AS points_needed
    FROM user_skill_state uss
    JOIN taxonomy_nodes tn ON tn.id = uss.taxonomy_node_id
    WHERE uss.user_id = p_user_id
      AND uss.is_covered = FALSE
    ORDER BY uss.total_points ASC, uss.accuracy ASC
    LIMIT p_limit
  ) weak;
  
  RETURN COALESCE(result, '[]'::JSON);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- get_construct_scores: uses name, taxonomy_node_id
CREATE OR REPLACE FUNCTION get_construct_scores(p_user_id UUID)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_agg(row_to_json(construct))
  INTO result
  FROM (
    SELECT
      tn2.id AS construct_id,
      tn2.name AS construct_name,
      COUNT(DISTINCT uss.taxonomy_node_id) AS total_skills,
      COUNT(DISTINCT uss.taxonomy_node_id) FILTER (WHERE uss.is_covered = TRUE) AS covered_skills,
      COALESCE(AVG(uss.accuracy) FILTER (WHERE uss.attempts_count > 0), 0) AS avg_accuracy,
      COALESCE(SUM(uss.total_points), 0) AS total_points
    FROM taxonomy_nodes tn5
    JOIN taxonomy_nodes tn4 ON tn4.id = tn5.parent_id AND tn4.level = 4
    JOIN taxonomy_nodes tn3 ON tn3.id = tn4.parent_id AND tn3.level = 3
    JOIN taxonomy_nodes tn2 ON tn2.id = tn3.parent_id AND tn2.level = 2
    LEFT JOIN user_skill_state uss ON uss.taxonomy_node_id = tn5.id AND uss.user_id = p_user_id
    WHERE tn5.level = 5
    GROUP BY tn2.id, tn2.name
    ORDER BY tn2.name
  ) construct;
  
  RETURN COALESCE(result, '[]'::JSON);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- upsert_skill_state: uses taxonomy_node_id, attempts_count, correct_count, speed_avg
CREATE OR REPLACE FUNCTION upsert_skill_state(
  p_user_id UUID,
  p_skill_id TEXT,
  p_is_correct BOOLEAN,
  p_difficulty TEXT,
  p_points INTEGER,
  p_time_sec FLOAT DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO user_skill_state (
    user_id, taxonomy_node_id, total_points, accuracy, attempts_count, correct_count,
    l1_correct, l2_correct, l3_correct, speed_avg, last_seen_at
  )
  VALUES (
    p_user_id, p_skill_id, 
    CASE WHEN p_is_correct THEN p_points ELSE 0 END,
    CASE WHEN p_is_correct THEN 1.0 ELSE 0.0 END,
    1,
    CASE WHEN p_is_correct THEN 1 ELSE 0 END,
    CASE WHEN p_is_correct AND p_difficulty = 'L1' THEN 1 ELSE 0 END,
    CASE WHEN p_is_correct AND p_difficulty = 'L2' THEN 1 ELSE 0 END,
    CASE WHEN p_is_correct AND p_difficulty = 'L3' THEN 1 ELSE 0 END,
    p_time_sec,
    NOW()
  )
  ON CONFLICT (user_id, taxonomy_node_id) DO UPDATE SET
    total_points = user_skill_state.total_points + CASE WHEN p_is_correct THEN p_points ELSE 0 END,
    attempts_count = user_skill_state.attempts_count + 1,
    correct_count = user_skill_state.correct_count + CASE WHEN p_is_correct THEN 1 ELSE 0 END,
    accuracy = (user_skill_state.correct_count + CASE WHEN p_is_correct THEN 1 ELSE 0 END)::FLOAT 
               / (user_skill_state.attempts_count + 1)::FLOAT,
    l1_correct = user_skill_state.l1_correct + CASE WHEN p_is_correct AND p_difficulty = 'L1' THEN 1 ELSE 0 END,
    l2_correct = user_skill_state.l2_correct + CASE WHEN p_is_correct AND p_difficulty = 'L2' THEN 1 ELSE 0 END,
    l3_correct = user_skill_state.l3_correct + CASE WHEN p_is_correct AND p_difficulty = 'L3' THEN 1 ELSE 0 END,
    speed_avg = CASE 
      WHEN p_time_sec IS NOT NULL AND user_skill_state.speed_avg IS NOT NULL 
      THEN (user_skill_state.speed_avg * user_skill_state.attempts_count + p_time_sec) / (user_skill_state.attempts_count + 1)
      WHEN p_time_sec IS NOT NULL THEN p_time_sec
      ELSE user_skill_state.speed_avg
    END,
    last_seen_at = NOW(),
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- get_active_plan: uses order_index
CREATE OR REPLACE FUNCTION get_active_plan(p_user_id UUID)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'cycle', row_to_json(pc),
    'tasks', (
      SELECT json_agg(row_to_json(pt) ORDER BY pt.order_index)
      FROM plan_tasks pt
      WHERE pt.cycle_id = pc.id
    )
  ) INTO result
  FROM plan_cycles pc
  WHERE pc.user_id = p_user_id
    AND pc.status = 'active'
  ORDER BY pc.created_at DESC
  LIMIT 1;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- 14. UPDATE VIEWS
-- ============================================================

-- Drop and recreate taxonomy_tree view with correct column names
DROP VIEW IF EXISTS taxonomy_tree;

CREATE OR REPLACE VIEW taxonomy_tree AS
SELECT 
  tn.id,
  tn.name,
  tn.level,
  tn.parent_id,
  tn.exam_id,
  tn.has_material_card,
  parent.name AS parent_name,
  (SELECT COUNT(*) FROM taxonomy_nodes child WHERE child.parent_id = tn.id) AS child_count,
  (SELECT COUNT(*) FROM questions q WHERE q.micro_skill_id = tn.id) AS question_count
FROM taxonomy_nodes tn
LEFT JOIN taxonomy_nodes parent ON parent.id = tn.parent_id;

GRANT SELECT ON taxonomy_tree TO authenticated;

-- ============================================================
-- 15. UPDATE TRIGGERS
-- ============================================================

-- update_has_material_card trigger function uses micro_skill_id now
CREATE OR REPLACE FUNCTION update_has_material_card()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    UPDATE taxonomy_nodes
    SET has_material_card = TRUE
    WHERE id = NEW.micro_skill_id AND level = 5;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    IF NOT EXISTS (
      SELECT 1 FROM material_cards 
      WHERE micro_skill_id = OLD.micro_skill_id AND id != OLD.id
    ) THEN
      UPDATE taxonomy_nodes
      SET has_material_card = FALSE
      WHERE id = OLD.micro_skill_id AND level = 5;
    END IF;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 16. INCREMENT_PROFILE_POINTS (if not exists, create it)
-- ============================================================
CREATE OR REPLACE FUNCTION increment_profile_points(
  p_user_id UUID,
  p_points INTEGER
)
RETURNS VOID AS $$
BEGIN
  UPDATE profiles 
  SET total_points = COALESCE(total_points, 0) + p_points,
      updated_at = NOW()
  WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
