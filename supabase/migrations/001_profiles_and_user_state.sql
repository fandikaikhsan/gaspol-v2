-- Migration 001: Profiles and User State
-- Core user tables extending Supabase auth

-- Profiles (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  display_name TEXT,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  
  -- Onboarding data
  exam_type TEXT CHECK (exam_type IN ('saintek', 'soshum', 'campuran')),
  exam_date DATE,
  package_days INTEGER,
  time_budget_min INTEGER,
  target_university TEXT,
  target_major TEXT,
  target_score INTEGER,
  
  -- Gamification
  total_points INTEGER NOT NULL DEFAULT 0,
  streak_days INTEGER NOT NULL DEFAULT 0,
  last_active_date DATE,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policies: users can read/update their own profile, admins can read all
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- User State (state machine tracking)
CREATE TABLE user_state (
  user_id UUID PRIMARY KEY REFERENCES profiles ON DELETE CASCADE,
  current_phase TEXT NOT NULL DEFAULT 'ONBOARDING'
    CHECK (current_phase IN (
      'ONBOARDING',
      'BASELINE_TEST',
      'INITIAL_PLAN',
      'ACTIVE_LEARNING',
      'RECYCLE_CHECK',
      'COMPLETED'
    )),
  current_exam_id UUID,
  current_cycle_id UUID,
  current_checkpoint_id UUID,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE user_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own state"
  ON user_state FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own state"
  ON user_state FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own state"
  ON user_state FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Auto-create profile and user_state on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, display_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email),
    'student'
  );
  
  INSERT INTO user_state (user_id, current_phase)
  VALUES (NEW.id, 'ONBOARDING');
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER user_state_updated_at
  BEFORE UPDATE ON user_state
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
