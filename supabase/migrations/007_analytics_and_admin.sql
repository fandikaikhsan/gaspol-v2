-- Migration 007: Analytics Snapshots and Admin Tables
-- Analytics, AI run tracking, and campus scoring

-- Analytics snapshots (periodic aggregated data)
CREATE TABLE analytics_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles ON DELETE CASCADE,
  
  -- Core metrics
  readiness FLOAT NOT NULL DEFAULT 0,
  total_points INTEGER NOT NULL DEFAULT 0,
  
  -- Coverage
  coverage_data JSONB NOT NULL DEFAULT '{}',
  total_skills INTEGER NOT NULL DEFAULT 0,
  covered_skills INTEGER NOT NULL DEFAULT 0,
  coverage_percent FLOAT NOT NULL DEFAULT 0,
  
  -- Construct-level breakdown
  constructs JSONB NOT NULL DEFAULT '[]',
  
  -- Weak skills & error patterns
  weak_skills JSONB NOT NULL DEFAULT '[]',
  error_patterns JSONB NOT NULL DEFAULT '[]',
  
  -- Accuracy
  overall_accuracy FLOAT NOT NULL DEFAULT 0,
  
  snapshot_type TEXT NOT NULL DEFAULT 'manual' CHECK (snapshot_type IN ('manual', 'auto', 'milestone')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_analytics_user ON analytics_snapshots(user_id);
CREATE INDEX idx_analytics_created ON analytics_snapshots(user_id, created_at);

ALTER TABLE analytics_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own analytics"
  ON analytics_snapshots FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can insert analytics"
  ON analytics_snapshots FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- AI Run tracking (for LLM calls, token usage)
CREATE TABLE ai_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Context
  run_type TEXT NOT NULL CHECK (run_type IN ('generate_plan', 'generate_module', 'generate_snapshot', 'content_review')),
  user_id UUID REFERENCES profiles ON DELETE SET NULL,
  
  -- Input / Output
  input_data JSONB,
  output_data JSONB,
  
  -- Token tracking
  model TEXT,
  prompt_tokens INTEGER,
  completion_tokens INTEGER,
  total_tokens INTEGER,
  cost_usd FLOAT,
  
  -- Human-in-the-loop
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed', 'rejected')),
  reviewed_by UUID REFERENCES profiles ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  
  -- Timing
  latency_ms INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_runs_type ON ai_runs(run_type);
CREATE INDEX idx_ai_runs_user ON ai_runs(user_id);
CREATE INDEX idx_ai_runs_status ON ai_runs(status);

ALTER TABLE ai_runs ENABLE ROW LEVEL SECURITY;

-- Only admins can view AI runs
CREATE POLICY "Admins can view AI runs"
  ON ai_runs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Service can insert AI runs"
  ON ai_runs FOR INSERT
  WITH CHECK (TRUE); -- Service role inserts

CREATE POLICY "Admins can update AI runs"
  ON ai_runs FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Campus scoring reference data
CREATE TABLE campus_scores (
  id TEXT PRIMARY KEY,
  campus_name TEXT NOT NULL,
  program_name TEXT NOT NULL,
  
  -- Score thresholds
  min_score FLOAT,
  avg_score FLOAT,
  max_score FLOAT,
  
  -- Metadata
  year INTEGER,
  quota INTEGER,
  competition_ratio FLOAT,
  
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_campus_name ON campus_scores(campus_name);
CREATE INDEX idx_campus_program ON campus_scores(program_name);

ALTER TABLE campus_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view campus scores"
  ON campus_scores FOR SELECT
  USING (TRUE);

CREATE POLICY "Admins can manage campus scores"
  ON campus_scores FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE TRIGGER campus_scores_updated_at
  BEFORE UPDATE ON campus_scores
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
