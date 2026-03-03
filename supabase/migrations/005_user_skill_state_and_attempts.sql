-- Migration 005: User Skill State and Attempts
-- Per-skill tracking and individual question attempts

-- Per-skill performance (point-based coverage)
CREATE TABLE user_skill_state (
  user_id UUID NOT NULL REFERENCES profiles ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES taxonomy_nodes ON DELETE CASCADE,
  
  -- Point-based coverage
  total_points INTEGER NOT NULL DEFAULT 0,
  is_covered BOOLEAN GENERATED ALWAYS AS (total_points >= 20) STORED,
  
  -- Performance metrics
  accuracy FLOAT NOT NULL DEFAULT 0,
  total_attempts INTEGER NOT NULL DEFAULT 0,
  correct_attempts INTEGER NOT NULL DEFAULT 0,
  
  -- Breakdown by difficulty
  l1_correct INTEGER NOT NULL DEFAULT 0,
  l2_correct INTEGER NOT NULL DEFAULT 0,
  l3_correct INTEGER NOT NULL DEFAULT 0,
  
  -- Speed tracking
  avg_time_sec FLOAT,
  
  last_difficulty TEXT CHECK (last_difficulty IN ('L1', 'L2', 'L3')),
  last_seen_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  PRIMARY KEY (user_id, skill_id)
);

CREATE INDEX idx_user_skill_user ON user_skill_state(user_id);
CREATE INDEX idx_user_skill_skill ON user_skill_state(skill_id);
CREATE INDEX idx_user_skill_covered ON user_skill_state(user_id, is_covered);

ALTER TABLE user_skill_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own skill state"
  ON user_skill_state FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can upsert own skill state"
  ON user_skill_state FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own skill state"
  ON user_skill_state FOR UPDATE
  USING (auth.uid() = user_id);

-- Individual question attempts
CREATE TABLE attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions ON DELETE CASCADE,
  module_id TEXT REFERENCES modules ON DELETE SET NULL,
  
  -- Response
  selected_option TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  response_time_ms INTEGER,
  
  -- Points (denormalized for audit trail)
  difficulty TEXT NOT NULL CHECK (difficulty IN ('L1', 'L2', 'L3')),
  points_earned INTEGER NOT NULL DEFAULT 0,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_attempts_user ON attempts(user_id);
CREATE INDEX idx_attempts_module ON attempts(user_id, module_id);
CREATE INDEX idx_attempts_question ON attempts(question_id);
CREATE INDEX idx_attempts_created ON attempts(created_at);

ALTER TABLE attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own attempts"
  ON attempts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own attempts"
  ON attempts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Module completion records
CREATE TABLE module_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles ON DELETE CASCADE,
  module_id TEXT NOT NULL REFERENCES modules ON DELETE CASCADE,
  
  -- Results
  total_questions INTEGER NOT NULL DEFAULT 0,
  correct_answers INTEGER NOT NULL DEFAULT 0,
  accuracy FLOAT,
  total_points INTEGER NOT NULL DEFAULT 0,
  passed BOOLEAN NOT NULL DEFAULT FALSE,
  
  -- Weak skills for failed modules
  weak_skills JSONB,
  
  attempt_number INTEGER NOT NULL DEFAULT 1,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_module_completions_user ON module_completions(user_id);
CREATE INDEX idx_module_completions_module ON module_completions(module_id);

ALTER TABLE module_completions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own completions"
  ON module_completions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own completions"
  ON module_completions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER user_skill_state_updated_at
  BEFORE UPDATE ON user_skill_state
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- RPC: Increment profile points (called from API)
CREATE OR REPLACE FUNCTION increment_profile_points(
  p_user_id UUID,
  p_points INTEGER
)
RETURNS VOID AS $$
BEGIN
  UPDATE profiles
  SET total_points = total_points + p_points,
      updated_at = NOW()
  WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
