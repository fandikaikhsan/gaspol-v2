-- Migration 010: Schema Audit Fixes
-- Fixes identified during post-generation audit

-- 1. Add status column to recycle_checkpoints (was in TypeScript but missing from SQL)
ALTER TABLE recycle_checkpoints
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'locked'
  CHECK (status IN ('locked', 'unlocked', 'in_progress', 'completed'));

-- 2. Add completed_module_ids to recycle_checkpoints
ALTER TABLE recycle_checkpoints
  ADD COLUMN IF NOT EXISTS completed_module_ids TEXT[] NOT NULL DEFAULT '{}';

-- 3. Add unique constraint on material_cards.micro_skill_id (one card per skill)
-- First drop if exists, then create
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'material_cards_micro_skill_id_unique'
  ) THEN
    ALTER TABLE material_cards
      ADD CONSTRAINT material_cards_micro_skill_id_unique UNIQUE (micro_skill_id);
  END IF;
END $$;

-- 4. Update RLS policy for recycle_checkpoints to allow UPDATE (for status changes)
DROP POLICY IF EXISTS "Users can update own checkpoints" ON recycle_checkpoints;
CREATE POLICY "Users can update own checkpoints" ON recycle_checkpoints
  FOR UPDATE USING (auth.uid() = user_id);

-- 5. Increment profile points RPC (used by submit-attempt flow)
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
