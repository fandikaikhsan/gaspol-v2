-- Migration 002: Exams and Taxonomy
-- Content structure tables

-- Exam definitions
CREATE TABLE exams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  exam_type TEXT CHECK (exam_type IN ('saintek', 'soshum', 'campuran')),
  year INTEGER,
  description TEXT,
  
  -- Research data (AI-generated, admin-confirmed)
  structure_metadata JSONB,
  construct_profile JSONB,
  error_patterns JSONB,
  
  -- Exam date
  default_exam_date DATE,
  exam_date_source TEXT,
  
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE exams ENABLE ROW LEVEL SECURITY;

-- Everyone can read published exams; admins can CRUD
CREATE POLICY "Anyone can view published exams"
  ON exams FOR SELECT
  USING (status = 'published' OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Admins can manage exams"
  ON exams FOR ALL
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- 5-level taxonomy hierarchy
CREATE TABLE taxonomy_nodes (
  id TEXT PRIMARY KEY,  -- e.g., 'UTBK26.TPS.PU.001'
  exam_id UUID NOT NULL REFERENCES exams ON DELETE CASCADE,
  parent_id TEXT REFERENCES taxonomy_nodes ON DELETE CASCADE,
  level INTEGER NOT NULL CHECK (level BETWEEN 1 AND 5),
  -- 1=Subject, 2=Subtest, 3=Topic, 4=Subtopic, 5=Micro-skill
  
  label TEXT NOT NULL,
  code TEXT NOT NULL,
  description TEXT,
  
  -- Cognitive metadata
  cognitive_level TEXT CHECK (cognitive_level IN ('L1', 'L2', 'L3')),
  construct_weights JSONB,
  expected_time_sec INTEGER,
  
  -- For level 5 only
  has_material_card BOOLEAN NOT NULL DEFAULT FALSE,
  
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX idx_taxonomy_exam ON taxonomy_nodes(exam_id);
CREATE INDEX idx_taxonomy_parent ON taxonomy_nodes(parent_id);
CREATE INDEX idx_taxonomy_level ON taxonomy_nodes(level);

ALTER TABLE taxonomy_nodes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view taxonomy"
  ON taxonomy_nodes FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage taxonomy"
  ON taxonomy_nodes FOR ALL
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- Add foreign key from user_state to exams
ALTER TABLE user_state 
  ADD CONSTRAINT fk_user_state_exam 
  FOREIGN KEY (current_exam_id) REFERENCES exams(id);

CREATE TRIGGER exams_updated_at
  BEFORE UPDATE ON exams
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
