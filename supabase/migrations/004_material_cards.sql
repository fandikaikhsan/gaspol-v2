-- Migration 004: Material Cards
-- Learning material for each micro-skill

CREATE TABLE material_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID NOT NULL REFERENCES exams ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES taxonomy_nodes ON DELETE CASCADE,
  
  -- Content
  title TEXT NOT NULL,
  card_type TEXT NOT NULL DEFAULT 'core_idea'
    CHECK (card_type IN ('core_idea', 'key_facts', 'common_mistakes', 'examples')),
  content TEXT NOT NULL,
  
  -- Structured content (optional JSON for richer content)
  facts JSONB,
  common_mistakes JSONB,
  examples JSONB,  -- Array of {problem, solution, explanation}
  
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_material_cards_skill ON material_cards(skill_id);
CREATE INDEX idx_material_cards_exam ON material_cards(exam_id);

ALTER TABLE material_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view published materials"
  ON material_cards FOR SELECT
  USING (
    status = 'published' OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can manage materials"
  ON material_cards FOR ALL
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- Update taxonomy_nodes.has_material_card when material cards are added/removed
CREATE OR REPLACE FUNCTION update_has_material_card()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    UPDATE taxonomy_nodes
    SET has_material_card = TRUE
    WHERE id = NEW.skill_id AND level = 5;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    -- Check if any material cards remain for this skill
    IF NOT EXISTS (
      SELECT 1 FROM material_cards 
      WHERE skill_id = OLD.skill_id AND id != OLD.id
    ) THEN
      UPDATE taxonomy_nodes
      SET has_material_card = FALSE
      WHERE id = OLD.skill_id AND level = 5;
    END IF;
    RETURN OLD;
  END IF;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER material_card_taxonomy_sync
  AFTER INSERT OR UPDATE OR DELETE ON material_cards
  FOR EACH ROW EXECUTE FUNCTION update_has_material_card();

CREATE TRIGGER material_cards_updated_at
  BEFORE UPDATE ON material_cards
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
