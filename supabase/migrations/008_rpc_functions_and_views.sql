-- Migration 008: RPC Functions, Views, and Helper Utilities
-- Note: These use pre-009 column names. Migration 009 will CREATE OR REPLACE
-- with the renamed columns.

-- RPC: Get user readiness stats
CREATE OR REPLACE FUNCTION get_user_readiness(p_user_id UUID)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_skills', COUNT(*),
    'covered_skills', COUNT(*) FILTER (WHERE is_covered = TRUE),
    'total_points', COALESCE(SUM(total_points), 0),
    'overall_accuracy', COALESCE(AVG(accuracy) FILTER (WHERE total_attempts > 0), 0),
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

-- RPC: Get weak skills for a user (below coverage threshold)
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
      uss.skill_id,
      tn.label AS skill_name,
      tn.parent_id,
      uss.total_points,
      uss.accuracy,
      uss.total_attempts,
      (20 - uss.total_points) AS points_needed
    FROM user_skill_state uss
    JOIN taxonomy_nodes tn ON tn.id = uss.skill_id
    WHERE uss.user_id = p_user_id
      AND uss.is_covered = FALSE
    ORDER BY uss.total_points ASC, uss.accuracy ASC
    LIMIT p_limit
  ) weak;
  
  RETURN COALESCE(result, '[]'::JSON);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RPC: Get construct-level scores (level 2 taxonomy aggregation)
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
      tn2.label AS construct_name,
      COUNT(DISTINCT uss.skill_id) AS total_skills,
      COUNT(DISTINCT uss.skill_id) FILTER (WHERE uss.is_covered = TRUE) AS covered_skills,
      COALESCE(AVG(uss.accuracy) FILTER (WHERE uss.total_attempts > 0), 0) AS avg_accuracy,
      COALESCE(SUM(uss.total_points), 0) AS total_points
    FROM taxonomy_nodes tn5
    JOIN taxonomy_nodes tn4 ON tn4.id = tn5.parent_id AND tn4.level = 4
    JOIN taxonomy_nodes tn3 ON tn3.id = tn4.parent_id AND tn3.level = 3
    JOIN taxonomy_nodes tn2 ON tn2.id = tn3.parent_id AND tn2.level = 2
    LEFT JOIN user_skill_state uss ON uss.skill_id = tn5.id AND uss.user_id = p_user_id
    WHERE tn5.level = 5
    GROUP BY tn2.id, tn2.label
    ORDER BY tn2.label
  ) construct;
  
  RETURN COALESCE(result, '[]'::JSON);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RPC: Upsert user skill state after an attempt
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
    user_id, skill_id, total_points, accuracy, total_attempts, correct_attempts,
    l1_correct, l2_correct, l3_correct, avg_time_sec, last_difficulty, last_seen_at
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
    p_difficulty,
    NOW()
  )
  ON CONFLICT (user_id, skill_id) DO UPDATE SET
    total_points = user_skill_state.total_points + CASE WHEN p_is_correct THEN p_points ELSE 0 END,
    total_attempts = user_skill_state.total_attempts + 1,
    correct_attempts = user_skill_state.correct_attempts + CASE WHEN p_is_correct THEN 1 ELSE 0 END,
    accuracy = (user_skill_state.correct_attempts + CASE WHEN p_is_correct THEN 1 ELSE 0 END)::FLOAT 
               / (user_skill_state.total_attempts + 1)::FLOAT,
    l1_correct = user_skill_state.l1_correct + CASE WHEN p_is_correct AND p_difficulty = 'L1' THEN 1 ELSE 0 END,
    l2_correct = user_skill_state.l2_correct + CASE WHEN p_is_correct AND p_difficulty = 'L2' THEN 1 ELSE 0 END,
    l3_correct = user_skill_state.l3_correct + CASE WHEN p_is_correct AND p_difficulty = 'L3' THEN 1 ELSE 0 END,
    avg_time_sec = CASE 
      WHEN p_time_sec IS NOT NULL AND user_skill_state.avg_time_sec IS NOT NULL 
      THEN (user_skill_state.avg_time_sec * user_skill_state.total_attempts + p_time_sec) / (user_skill_state.total_attempts + 1)
      WHEN p_time_sec IS NOT NULL THEN p_time_sec
      ELSE user_skill_state.avg_time_sec
    END,
    last_difficulty = p_difficulty,
    last_seen_at = NOW(),
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RPC: Get plan cycle with tasks
CREATE OR REPLACE FUNCTION get_active_plan(p_user_id UUID)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'cycle', row_to_json(pc),
    'tasks', (
      SELECT json_agg(row_to_json(pt) ORDER BY pt.sort_order)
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

-- View: Taxonomy tree with coverage stats (useful for review page)
CREATE OR REPLACE VIEW taxonomy_tree AS
SELECT 
  tn.id,
  tn.label,
  tn.level,
  tn.parent_id,
  tn.exam_id,
  tn.has_material_card,
  parent.label AS parent_title,
  (SELECT COUNT(*) FROM taxonomy_nodes child WHERE child.parent_id = tn.id) AS child_count,
  (SELECT COUNT(*) FROM questions q WHERE q.skill_id = tn.id) AS question_count
FROM taxonomy_nodes tn
LEFT JOIN taxonomy_nodes parent ON parent.id = tn.parent_id;

-- Grant access to views
GRANT SELECT ON taxonomy_tree TO authenticated;
