-- Migration 006: Plan Cycles, Tasks, and Recycle Checkpoints
-- Plan generation and task tracking for the study timeline

-- Plan cycles represent a generated study plan
CREATE TABLE plan_cycles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles ON DELETE CASCADE,
  
  cycle_number INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'abandoned')),
  
  -- Aggregated results
  total_tasks INTEGER NOT NULL DEFAULT 0,
  completed_tasks INTEGER NOT NULL DEFAULT 0,
  passed_tasks INTEGER NOT NULL DEFAULT 0,
  
  -- Weak skills that triggered this cycle
  weak_skills JSONB,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_plan_cycles_user ON plan_cycles(user_id);
CREATE INDEX idx_plan_cycles_status ON plan_cycles(user_id, status);

ALTER TABLE plan_cycles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own plan cycles"
  ON plan_cycles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own plan cycles"
  ON plan_cycles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own plan cycles"
  ON plan_cycles FOR UPDATE
  USING (auth.uid() = user_id);

-- Individual plan tasks (one per module in a cycle)
CREATE TABLE plan_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id UUID NOT NULL REFERENCES plan_cycles ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles ON DELETE CASCADE,
  module_id TEXT NOT NULL REFERENCES modules ON DELETE CASCADE,
  
  -- Ordering and status
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'passed', 'failed')),
  
  -- Skill targeting
  skill_id TEXT REFERENCES taxonomy_nodes ON DELETE SET NULL,
  priority TEXT CHECK (priority IN ('urgent', 'normal', 'review')),
  
  -- Results (populated on completion)
  accuracy FLOAT,
  points_earned INTEGER,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_plan_tasks_cycle ON plan_tasks(cycle_id);
CREATE INDEX idx_plan_tasks_user ON plan_tasks(user_id);
CREATE INDEX idx_plan_tasks_status ON plan_tasks(user_id, status);
CREATE INDEX idx_plan_tasks_module ON plan_tasks(module_id);

ALTER TABLE plan_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own plan tasks"
  ON plan_tasks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own plan tasks"
  ON plan_tasks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own plan tasks"
  ON plan_tasks FOR UPDATE
  USING (auth.uid() = user_id);

-- Recycle checkpoints for the adaptive loop
CREATE TABLE recycle_checkpoints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles ON DELETE CASCADE,
  cycle_id UUID NOT NULL REFERENCES plan_cycles ON DELETE CASCADE,
  
  -- Summary at checkpoint
  covered_skills INTEGER NOT NULL DEFAULT 0,
  total_skills INTEGER NOT NULL DEFAULT 0,
  still_weak JSONB, -- array of skill IDs still below threshold
  
  -- Modules generated for next iteration
  module_ids TEXT[] DEFAULT '{}',
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_recycle_user ON recycle_checkpoints(user_id);
CREATE INDEX idx_recycle_cycle ON recycle_checkpoints(cycle_id);

ALTER TABLE recycle_checkpoints ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own recycle checkpoints"
  ON recycle_checkpoints FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own recycle checkpoints"
  ON recycle_checkpoints FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Updated at triggers
CREATE TRIGGER plan_cycles_updated_at
  BEFORE UPDATE ON plan_cycles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER plan_tasks_updated_at
  BEFORE UPDATE ON plan_tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
