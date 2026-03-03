-- Migration 003: Questions and Modules
-- Content tables for learning materials

-- Question bank
CREATE TABLE questions (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  exam_id UUID NOT NULL REFERENCES exams ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES taxonomy_nodes ON DELETE CASCADE,
  
  -- Question format
  format TEXT NOT NULL DEFAULT 'MCQ5'
    CHECK (format IN ('MCQ5', 'MCQ4', 'MCK', 'TF', 'FILL')),
  
  -- Difficulty (REQUIRED for point system)
  difficulty TEXT NOT NULL CHECK (difficulty IN ('L1', 'L2', 'L3')),
  point_value INTEGER GENERATED ALWAYS AS (
    CASE difficulty
      WHEN 'L1' THEN 1
      WHEN 'L2' THEN 2
      WHEN 'L3' THEN 5
    END
  ) STORED,
  
  -- Content
  stem_text TEXT NOT NULL,
  options JSONB,  -- Array of option strings
  correct_option TEXT NOT NULL,  -- 'A', 'B', 'C', 'D', 'E'
  explanation TEXT,
  
  -- Metadata
  construct_weights JSONB,
  expected_time_sec INTEGER,
  cognitive_level TEXT,
  
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_questions_exam ON questions(exam_id);
CREATE INDEX idx_questions_skill ON questions(skill_id);
CREATE INDEX idx_questions_difficulty ON questions(difficulty);
CREATE INDEX idx_questions_status ON questions(status);

ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view published questions"
  ON questions FOR SELECT
  USING (
    status = 'published' OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can manage questions"
  ON questions FOR ALL
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- Modules (question collections)
CREATE TABLE modules (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  exam_id UUID NOT NULL REFERENCES exams ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  topic_id TEXT REFERENCES taxonomy_nodes,  -- Level 3 topic
  focus_skill_id TEXT REFERENCES taxonomy_nodes,  -- For drill/recycle modules
  
  module_type TEXT NOT NULL DEFAULT 'drill'
    CHECK (module_type IN ('baseline', 'drill', 'recycle')),
  
  question_count INTEGER NOT NULL DEFAULT 0,
  estimated_time_min INTEGER,
  pass_threshold FLOAT NOT NULL DEFAULT 0.7,
  
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_modules_exam ON modules(exam_id);
CREATE INDEX idx_modules_type ON modules(module_type);

ALTER TABLE modules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view published modules"
  ON modules FOR SELECT
  USING (
    status = 'published' OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can manage modules"
  ON modules FOR ALL
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- Module <-> Question junction
CREATE TABLE module_questions (
  module_id TEXT NOT NULL REFERENCES modules ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions ON DELETE CASCADE,
  order_index INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (module_id, question_id)
);

ALTER TABLE module_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view module questions"
  ON module_questions FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage module questions"
  ON module_questions FOR ALL
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE TRIGGER questions_updated_at
  BEFORE UPDATE ON questions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER modules_updated_at
  BEFORE UPDATE ON modules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
