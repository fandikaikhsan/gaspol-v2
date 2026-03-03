-- ============================================================
-- Gaspol MVP — Cleanup Seed Data
-- ============================================================
-- This script removes ALL mock/seed data inserted by seed.sql.
-- Run this when you want to start fresh or before deploying to production.
--
-- ⚠️  WARNING: This deletes ALL data from these tables.
--     It does NOT drop tables or migrations.
--     Auth users (auth.users) must be deleted separately via
--     the Supabase Dashboard (Authentication > Users).
-- ============================================================

BEGIN;

-- ============================================================
-- 1. USER-GENERATED DATA (depends on profiles, modules, questions)
-- ============================================================
-- Order matters: delete child tables before parent tables

-- Analytics & AI
DELETE FROM analytics_snapshots;
DELETE FROM ai_runs;

-- Plan & Progress
DELETE FROM recycle_checkpoints;
DELETE FROM plan_tasks;
DELETE FROM plan_cycles;

-- Learning progress
DELETE FROM module_completions;
DELETE FROM attempts;
DELETE FROM user_skill_state;

-- ============================================================
-- 2. CONTENT DATA
-- ============================================================
-- Module-question assignments
DELETE FROM module_questions;

-- Modules
DELETE FROM modules;

-- Material cards
DELETE FROM material_cards;

-- Questions
DELETE FROM questions;

-- Taxonomy (delete children first — level 5 → 1)
DELETE FROM taxonomy_nodes WHERE level = 5;
DELETE FROM taxonomy_nodes WHERE level = 4;
DELETE FROM taxonomy_nodes WHERE level = 3;
DELETE FROM taxonomy_nodes WHERE level = 2;
DELETE FROM taxonomy_nodes WHERE level = 1;

-- Exams
DELETE FROM exams;

-- Campus scores
DELETE FROM campus_scores;

-- ============================================================
-- 3. USER DATA (profiles & state)
-- ============================================================
-- Delete seed user state & profiles
-- (Real auth.users must be deleted via Supabase Dashboard)
DELETE FROM user_state WHERE user_id IN (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'
);
DELETE FROM profiles WHERE id IN (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'
);

COMMIT;

-- ============================================================
-- POST-CLEANUP NOTES
-- ============================================================
-- After running this script:
--
-- 1. Go to Supabase Dashboard → Authentication → Users
--    Delete any test users you created manually.
--
-- 2. If you want fresh seed data, re-run:
--    psql $DATABASE_URL < scripts/seed.sql
--
-- 3. The database schema (tables, functions, triggers) remains
--    intact. Only data rows are removed.
-- ============================================================
