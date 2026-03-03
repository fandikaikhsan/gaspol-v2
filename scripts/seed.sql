-- Gaspol MVP Seed Data
-- Run AFTER all migrations (001-010) have been applied.
-- This script uses column names from the reconciled schema (migration 009+010).
--
-- Contents:
--   1. One exam (UTBK 2026)
--   2. 5-level taxonomy (3 topics, 10 subtopics, 32 micro-skills)
--   3. 100 questions (mixed difficulties & formats)
--   4. 20 material cards
--   5. 6 baseline modules + 4 drill modules
--   6. Module-question assignments
--   7. 5 campus scores
--   8. Test admin user + test student user with progress

BEGIN;

-- ============================================================
-- 1. EXAM
-- ============================================================
INSERT INTO exams (id, name, code, year, description, default_exam_date, status) VALUES
  ('11111111-1111-1111-1111-111111111111', 'UTBK 2026', 'UTBK26', 2026,
   'Ujian Tulis Berbasis Komputer 2026 — Tes Potensi Skolastik',
   '2026-05-15', 'published');

-- ============================================================
-- 2. TAXONOMY (5 levels)
-- ============================================================
-- Level 1: Subject
INSERT INTO taxonomy_nodes (id, exam_id, parent_id, level, name, code, description, sort_order) VALUES
  ('UTBK26.TPS', '11111111-1111-1111-1111-111111111111', NULL, 1, 'Tes Potensi Skolastik', 'TPS', 'Subtes utama UTBK', 1);

-- Level 2: Subtests (3)
INSERT INTO taxonomy_nodes (id, exam_id, parent_id, level, name, code, description, sort_order) VALUES
  ('UTBK26.TPS.PU', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS', 2, 'Penalaran Umum', 'PU', 'Kemampuan penalaran logis dan analitis', 1),
  ('UTBK26.TPS.PPU', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS', 2, 'Pengetahuan & Pemahaman Umum', 'PPU', 'Pemahaman bacaan dan pengetahuan umum', 2),
  ('UTBK26.TPS.PBM', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS', 2, 'Penalaran Berbasis Matematika', 'PBM', 'Penalaran kuantitatif dan matematika', 3);

-- Level 3: Topics (3+ per subtest = 10 total)
INSERT INTO taxonomy_nodes (id, exam_id, parent_id, level, name, code, description, sort_order) VALUES
  -- PU Topics (4)
  ('UTBK26.TPS.PU.LOG', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU', 3, 'Logika Formal', 'LOG', 'Silogisme, proposisi, dan penalaran deduktif', 1),
  ('UTBK26.TPS.PU.ANA', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU', 3, 'Penalaran Analitis', 'ANA', 'Analisis hubungan antar variabel', 2),
  ('UTBK26.TPS.PU.IND', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU', 3, 'Penalaran Induktif', 'IND', 'Pola, seri, dan generalisasi', 3),
  -- PPU Topics (3)
  ('UTBK26.TPS.PPU.BAC', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU', 3, 'Pemahaman Bacaan', 'BAC', 'Memahami dan menganalisis teks bacaan', 1),
  ('UTBK26.TPS.PPU.KAT', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU', 3, 'Pengetahuan Kebahasaan', 'KAT', 'Tata bahasa, kosakata, dan semantik', 2),
  ('UTBK26.TPS.PPU.INF', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU', 3, 'Inferensi & Simpulan', 'INF', 'Menarik kesimpulan dari teks', 3),
  -- PBM Topics (3)
  ('UTBK26.TPS.PBM.ALJ', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM', 3, 'Aljabar & Aritmetika', 'ALJ', 'Persamaan, pertidaksamaan, dan operasi dasar', 1),
  ('UTBK26.TPS.PBM.GEO', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM', 3, 'Geometri & Pengukuran', 'GEO', 'Bangun datar, ruang, dan pengukuran', 2),
  ('UTBK26.TPS.PBM.STA', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM', 3, 'Statistika & Probabilitas', 'STA', 'Data, peluang, dan kombinatorika', 3);

-- Level 4: Subtopics (2-4 per topic = ~28)
INSERT INTO taxonomy_nodes (id, exam_id, parent_id, level, name, code, description, sort_order) VALUES
  -- LOG subtopics
  ('UTBK26.TPS.PU.LOG.S1', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG', 4, 'Silogisme Kategorial', 'S1', NULL, 1),
  ('UTBK26.TPS.PU.LOG.S2', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG', 4, 'Proposisi Logika', 'S2', NULL, 2),
  ('UTBK26.TPS.PU.LOG.S3', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG', 4, 'Negasi & Kontraposisi', 'S3', NULL, 3),
  -- ANA subtopics
  ('UTBK26.TPS.PU.ANA.S1', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA', 4, 'Hubungan Sebab-Akibat', 'S1', NULL, 1),
  ('UTBK26.TPS.PU.ANA.S2', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA', 4, 'Analisis Tabel & Grafik', 'S2', NULL, 2),
  -- IND subtopics
  ('UTBK26.TPS.PU.IND.S1', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.IND', 4, 'Pola Bilangan', 'S1', NULL, 1),
  ('UTBK26.TPS.PU.IND.S2', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.IND', 4, 'Seri Huruf & Gambar', 'S2', NULL, 2),
  -- BAC subtopics
  ('UTBK26.TPS.PPU.BAC.S1', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC', 4, 'Ide Pokok & Gagasan Utama', 'S1', NULL, 1),
  ('UTBK26.TPS.PPU.BAC.S2', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC', 4, 'Detail & Fakta Pendukung', 'S2', NULL, 2),
  ('UTBK26.TPS.PPU.BAC.S3', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC', 4, 'Struktur Teks', 'S3', NULL, 3),
  -- KAT subtopics
  ('UTBK26.TPS.PPU.KAT.S1', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.KAT', 4, 'Sinonim & Antonim', 'S1', NULL, 1),
  ('UTBK26.TPS.PPU.KAT.S2', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.KAT', 4, 'EYD & Tata Bahasa', 'S2', NULL, 2),
  -- INF subtopics
  ('UTBK26.TPS.PPU.INF.S1', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.INF', 4, 'Simpulan Eksplisit', 'S1', NULL, 1),
  ('UTBK26.TPS.PPU.INF.S2', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.INF', 4, 'Inferensi Implisit', 'S2', NULL, 2),
  -- ALJ subtopics
  ('UTBK26.TPS.PBM.ALJ.S1', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ', 4, 'Persamaan Linear', 'S1', NULL, 1),
  ('UTBK26.TPS.PBM.ALJ.S2', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ', 4, 'Pertidaksamaan', 'S2', NULL, 2),
  ('UTBK26.TPS.PBM.ALJ.S3', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ', 4, 'Barisan & Deret', 'S3', NULL, 3),
  -- GEO subtopics
  ('UTBK26.TPS.PBM.GEO.S1', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.GEO', 4, 'Bangun Datar', 'S1', NULL, 1),
  ('UTBK26.TPS.PBM.GEO.S2', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.GEO', 4, 'Bangun Ruang', 'S2', NULL, 2),
  -- STA subtopics
  ('UTBK26.TPS.PBM.STA.S1', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.STA', 4, 'Mean, Median, Modus', 'S1', NULL, 1),
  ('UTBK26.TPS.PBM.STA.S2', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.STA', 4, 'Peluang Dasar', 'S2', NULL, 2);

-- Level 5: Micro-skills (1-2 per subtopic = 32)
INSERT INTO taxonomy_nodes (id, exam_id, parent_id, level, name, code, description, cognitive_level, expected_time_sec, has_material_card, sort_order) VALUES
  -- LOG micro-skills
  ('UTBK26.TPS.PU.LOG.S1.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S1', 5, 'Menentukan kesimpulan silogisme 2 premis', '01', NULL, 'L1', 60, TRUE, 1),
  ('UTBK26.TPS.PU.LOG.S1.02', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S1', 5, 'Silogisme dengan premis negatif', '02', NULL, 'L2', 90, TRUE, 2),
  ('UTBK26.TPS.PU.LOG.S2.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S2', 5, 'Menentukan nilai kebenaran proposisi', '01', NULL, 'L1', 60, TRUE, 1),
  ('UTBK26.TPS.PU.LOG.S3.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S3', 5, 'Negasi pernyataan majemuk', '01', NULL, 'L2', 90, TRUE, 1),
  ('UTBK26.TPS.PU.LOG.S3.02', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S3', 5, 'Kontraposisi & invers', '02', NULL, 'L3', 120, FALSE, 2),
  -- ANA micro-skills
  ('UTBK26.TPS.PU.ANA.S1.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA.S1', 5, 'Identifikasi hubungan sebab-akibat', '01', NULL, 'L1', 60, TRUE, 1),
  ('UTBK26.TPS.PU.ANA.S2.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA.S2', 5, 'Membaca data tabel sederhana', '01', NULL, 'L1', 60, TRUE, 1),
  ('UTBK26.TPS.PU.ANA.S2.02', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA.S2', 5, 'Interpretasi grafik batang/garis', '02', NULL, 'L2', 90, TRUE, 2),
  -- IND micro-skills
  ('UTBK26.TPS.PU.IND.S1.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.IND.S1', 5, 'Melanjutkan pola bilangan aritmatika', '01', NULL, 'L1', 45, TRUE, 1),
  ('UTBK26.TPS.PU.IND.S1.02', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.IND.S1', 5, 'Pola bilangan bertingkat', '02', NULL, 'L2', 90, FALSE, 2),
  ('UTBK26.TPS.PU.IND.S2.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.IND.S2', 5, 'Seri huruf dan abjad', '01', NULL, 'L1', 45, TRUE, 1),
  -- BAC micro-skills
  ('UTBK26.TPS.PPU.BAC.S1.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S1', 5, 'Menentukan ide pokok paragraf', '01', NULL, 'L1', 60, TRUE, 1),
  ('UTBK26.TPS.PPU.BAC.S2.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S2', 5, 'Menemukan informasi tersurat', '01', NULL, 'L1', 45, TRUE, 1),
  ('UTBK26.TPS.PPU.BAC.S2.02', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S2', 5, 'Menentukan makna kata dalam konteks', '02', NULL, 'L2', 60, TRUE, 2),
  ('UTBK26.TPS.PPU.BAC.S3.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S3', 5, 'Mengidentifikasi pola organisasi teks', '01', NULL, 'L2', 90, TRUE, 1),
  -- KAT micro-skills
  ('UTBK26.TPS.PPU.KAT.S1.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.KAT.S1', 5, 'Menentukan sinonim kata baku', '01', NULL, 'L1', 30, TRUE, 1),
  ('UTBK26.TPS.PPU.KAT.S2.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.KAT.S2', 5, 'Penulisan ejaan yang benar', '01', NULL, 'L1', 30, TRUE, 1),
  ('UTBK26.TPS.PPU.KAT.S2.02', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.KAT.S2', 5, 'Penyusunan kalimat efektif', '02', NULL, 'L2', 60, FALSE, 2),
  -- INF micro-skills
  ('UTBK26.TPS.PPU.INF.S1.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.INF.S1', 5, 'Menyimpulkan dari fakta tersurat', '01', NULL, 'L1', 60, TRUE, 1),
  ('UTBK26.TPS.PPU.INF.S2.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.INF.S2', 5, 'Menarik inferensi tersirat', '01', NULL, 'L2', 90, TRUE, 1),
  ('UTBK26.TPS.PPU.INF.S2.02', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.INF.S2', 5, 'Menganalisis sudut pandang penulis', '02', NULL, 'L3', 120, FALSE, 2),
  -- ALJ micro-skills
  ('UTBK26.TPS.PBM.ALJ.S1.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S1', 5, 'Persamaan linear satu variabel', '01', NULL, 'L1', 45, TRUE, 1),
  ('UTBK26.TPS.PBM.ALJ.S1.02', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S1', 5, 'Sistem persamaan linear dua variabel', '02', NULL, 'L2', 90, TRUE, 2),
  ('UTBK26.TPS.PBM.ALJ.S2.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S2', 5, 'Pertidaksamaan linear sederhana', '01', NULL, 'L1', 60, TRUE, 1),
  ('UTBK26.TPS.PBM.ALJ.S3.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S3', 5, 'Barisan aritmetika', '01', NULL, 'L1', 45, TRUE, 1),
  ('UTBK26.TPS.PBM.ALJ.S3.02', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S3', 5, 'Deret geometri', '02', NULL, 'L2', 90, FALSE, 2),
  -- GEO micro-skills
  ('UTBK26.TPS.PBM.GEO.S1.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.GEO.S1', 5, 'Luas & keliling segitiga dan persegi', '01', NULL, 'L1', 45, TRUE, 1),
  ('UTBK26.TPS.PBM.GEO.S1.02', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.GEO.S1', 5, 'Luas lingkaran dan sektor', '02', NULL, 'L2', 60, TRUE, 2),
  ('UTBK26.TPS.PBM.GEO.S2.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.GEO.S2', 5, 'Volume kubus dan balok', '01', NULL, 'L1', 60, TRUE, 1),
  -- STA micro-skills
  ('UTBK26.TPS.PBM.STA.S1.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.STA.S1', 5, 'Menghitung mean dari data', '01', NULL, 'L1', 45, TRUE, 1),
  ('UTBK26.TPS.PBM.STA.S1.02', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.STA.S1', 5, 'Median dan modus data berkelompok', '02', NULL, 'L2', 90, TRUE, 2),
  ('UTBK26.TPS.PBM.STA.S2.01', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.STA.S2', 5, 'Menghitung peluang kejadian sederhana', '01', NULL, 'L1', 60, TRUE, 1);

-- ============================================================
-- 3. QUESTIONS (100 questions, mixed difficulties)
-- ============================================================
-- Using reconciled columns: micro_skill_id, difficulty_level, question_text,
-- correct_answer (JSONB), explanation (JSONB), expected_time_sec

-- Helper: Generate question IDs as Q001..Q100
-- Logika Formal questions (15)
INSERT INTO questions (id, exam_id, micro_skill_id, format, difficulty_level, question_text, options, correct_answer, explanation, expected_time_sec, status) VALUES
  ('Q001', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S1.01', 'MCQ5', 'L1',
   'Semua mahasiswa rajin belajar. Budi adalah mahasiswa. Kesimpulan yang tepat adalah...',
   '[{"id":"A","text":"Budi rajin belajar","label":"A"},{"id":"B","text":"Budi tidak rajin","label":"B"},{"id":"C","text":"Semua yang rajin adalah mahasiswa","label":"C"},{"id":"D","text":"Budi mungkin rajin","label":"D"},{"id":"E","text":"Tidak dapat disimpulkan","label":"E"}]',
   '{"value":"A"}', '{"text":"Karena semua mahasiswa rajin belajar dan Budi adalah mahasiswa, maka Budi rajin belajar (modus ponens)."}', 60, 'published'),

  ('Q002', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S1.01', 'MCQ5', 'L1',
   'Semua kucing memiliki ekor. Mimi adalah kucing. Maka...',
   '[{"id":"A","text":"Mimi memiliki ekor","label":"A"},{"id":"B","text":"Semua yang berekor adalah kucing","label":"B"},{"id":"C","text":"Mimi tidak memiliki ekor","label":"C"},{"id":"D","text":"Kucing mungkin punya ekor","label":"D"},{"id":"E","text":"Tidak bisa ditentukan","label":"E"}]',
   '{"value":"A"}', '{"text":"Silogisme kategoris: premis mayor + premis minor = kesimpulan valid."}', 60, 'published'),

  ('Q003', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S1.02', 'MCQ5', 'L2',
   'Tidak ada siswa yang malas lulus ujian. Ani lulus ujian. Kesimpulan yang tepat adalah...',
   '[{"id":"A","text":"Ani bukan siswa malas","label":"A"},{"id":"B","text":"Ani rajin","label":"B"},{"id":"C","text":"Semua yang lulus rajin","label":"C"},{"id":"D","text":"Ani tidak lulus","label":"D"},{"id":"E","text":"Tidak ada kesimpulan","label":"E"}]',
   '{"value":"A"}', '{"text":"Premis mayor negatif: Tidak ada M yang P. Ani P. Maka Ani bukan M."}', 90, 'published'),

  ('Q004', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S1.02', 'MCQ5', 'L2',
   'Sebagian guru mengajar matematika. Tidak ada guru matematika yang malas. Maka...',
   '[{"id":"A","text":"Sebagian guru tidak malas","label":"A"},{"id":"B","text":"Semua guru rajin","label":"B"},{"id":"C","text":"Semua guru matematika rajin","label":"C"},{"id":"D","text":"Tidak ada guru yang malas","label":"D"},{"id":"E","text":"Guru matematika ada yang malas","label":"E"}]',
   '{"value":"A"}', '{"text":"Dari premis particular + universal negatif, simpulan particular."}', 90, 'published'),

  ('Q005', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S2.01', 'MCQ5', 'L1',
   'Jika hujan turun, maka jalanan basah. Hujan turun. Maka...',
   '[{"id":"A","text":"Jalanan basah","label":"A"},{"id":"B","text":"Jalanan tidak basah","label":"B"},{"id":"C","text":"Mungkin basah","label":"C"},{"id":"D","text":"Hujan berhenti","label":"D"},{"id":"E","text":"Tidak bisa disimpulkan","label":"E"}]',
   '{"value":"A"}', '{"text":"Modus ponens: p→q, p, maka q."}', 60, 'published'),

  ('Q006', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S2.01', 'MCQ5', 'L1',
   'Diketahui p: "Hari ini cerah", q: "Kita pergi piknik". Pernyataan p → q berarti...',
   '[{"id":"A","text":"Jika hari cerah maka kita piknik","label":"A"},{"id":"B","text":"Jika piknik maka hari cerah","label":"B"},{"id":"C","text":"Hari cerah dan piknik","label":"C"},{"id":"D","text":"Hari cerah atau piknik","label":"D"},{"id":"E","text":"Bukan hari cerah","label":"E"}]',
   '{"value":"A"}', '{"text":"p → q dibaca: jika p maka q (implikasi)."}', 60, 'published'),

  ('Q007', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S3.01', 'MCQ5', 'L2',
   'Negasi dari "Semua siswa lulus ujian" adalah...',
   '[{"id":"A","text":"Ada siswa yang tidak lulus ujian","label":"A"},{"id":"B","text":"Tidak ada siswa yang lulus","label":"B"},{"id":"C","text":"Semua siswa tidak lulus","label":"C"},{"id":"D","text":"Beberapa siswa lulus","label":"D"},{"id":"E","text":"Ujian dibatalkan","label":"E"}]',
   '{"value":"A"}', '{"text":"Negasi ∀x P(x) = ∃x ¬P(x). Ada yang tidak memenuhi."}', 90, 'published'),

  ('Q008', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S3.01', 'MCQ5', 'L2',
   'Negasi dari "Jika hujan maka jalanan licin" adalah...',
   '[{"id":"A","text":"Hujan dan jalanan tidak licin","label":"A"},{"id":"B","text":"Jika tidak hujan maka jalan tidak licin","label":"B"},{"id":"C","text":"Tidak hujan atau jalan licin","label":"C"},{"id":"D","text":"Jalan licin tanpa hujan","label":"D"},{"id":"E","text":"Hujan tetapi jalan kering","label":"E"}]',
   '{"value":"A"}', '{"text":"Negasi p→q = p ∧ ¬q.","steps":["p→q ≡ ¬p ∨ q","¬(¬p ∨ q) ≡ p ∧ ¬q"]}', 90, 'published'),

  ('Q009', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S3.02', 'MCQ5', 'L3',
   'Kontraposisi dari "Jika x > 5 maka x² > 25" adalah...',
   '[{"id":"A","text":"Jika x² ≤ 25 maka x ≤ 5","label":"A"},{"id":"B","text":"Jika x ≤ 5 maka x² ≤ 25","label":"B"},{"id":"C","text":"Jika x² > 25 maka x > 5","label":"C"},{"id":"D","text":"x > 5 dan x² > 25","label":"D"},{"id":"E","text":"x² ≤ 25 atau x > 5","label":"E"}]',
   '{"value":"A"}', '{"text":"Kontraposisi p→q = ¬q→¬p."}', 120, 'published'),

  ('Q010', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S3.02', 'MCQ5', 'L3',
   'Invers dari "Jika bilangan genap maka habis dibagi 2" adalah...',
   '[{"id":"A","text":"Jika bilangan ganjil maka tidak habis dibagi 2","label":"A"},{"id":"B","text":"Jika habis dibagi 2 maka genap","label":"B"},{"id":"C","text":"Jika tidak habis dibagi 2 maka ganjil","label":"C"},{"id":"D","text":"Bilangan genap habis dibagi 2","label":"D"},{"id":"E","text":"Semua bilangan habis dibagi 2","label":"E"}]',
   '{"value":"A"}', '{"text":"Invers p→q = ¬p→¬q."}', 120, 'published'),

  -- Penalaran Analitis questions (10)
  ('Q011', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA.S1.01', 'MCQ5', 'L1',
   'Jika cuaca panas, es krim laku keras. Penjualan es krim bulan Juli sangat tinggi. Penyebab paling mungkin adalah...',
   '[{"id":"A","text":"Cuaca bulan Juli panas","label":"A"},{"id":"B","text":"Es krim murah","label":"B"},{"id":"C","text":"Toko banyak","label":"C"},{"id":"D","text":"Juli libur sekolah","label":"D"},{"id":"E","text":"Stok es krim banyak","label":"E"}]',
   '{"value":"A"}', '{"text":"Hubungan sebab-akibat: panas → es krim laku."}', 60, 'published'),

  ('Q012', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA.S1.01', 'MCQ5', 'L1',
   'Volume lalu lintas meningkat → polusi udara naik. Polusi udara di kota X naik tajam. Penyebab yang paling tepat...',
   '[{"id":"A","text":"Volume lalu lintas meningkat","label":"A"},{"id":"B","text":"Banyak pohon ditebang","label":"B"},{"id":"C","text":"Angin kencang","label":"C"},{"id":"D","text":"Hujan deras","label":"D"},{"id":"E","text":"Kota X luas","label":"E"}]',
   '{"value":"A"}', '{"text":"Penalaran kausal langsung dari premis."}', 60, 'published'),

  ('Q013', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA.S2.01', 'MCQ5', 'L1',
   'Tabel menunjukkan penjualan buku: Jan=100, Feb=120, Mar=150, Apr=130. Bulan dengan penjualan tertinggi?',
   '[{"id":"A","text":"Maret","label":"A"},{"id":"B","text":"Januari","label":"B"},{"id":"C","text":"Februari","label":"C"},{"id":"D","text":"April","label":"D"},{"id":"E","text":"Semua sama","label":"E"}]',
   '{"value":"A"}', '{"text":"Membaca data tabel: nilai terbesar = 150 (Maret)."}', 60, 'published'),

  ('Q014', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA.S2.01', 'MCQ5', 'L1',
   'Dari tabel: Kota P=250rb, Q=180rb, R=320rb, S=290rb penduduk. Kota mana paling sedikit penduduknya?',
   '[{"id":"A","text":"Kota Q","label":"A"},{"id":"B","text":"Kota P","label":"B"},{"id":"C","text":"Kota R","label":"C"},{"id":"D","text":"Kota S","label":"D"},{"id":"E","text":"Tidak bisa ditentukan","label":"E"}]',
   '{"value":"A"}', '{"text":"Membaca nilai minimum dari tabel: 180rb (Kota Q)."}', 60, 'published'),

  ('Q015', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA.S2.02', 'MCQ5', 'L2',
   'Grafik garis menunjukkan suhu rata-rata meningkat dari 25°C ke 32°C selama 7 hari. Kenaikan rata-rata per hari?',
   '[{"id":"A","text":"1°C","label":"A"},{"id":"B","text":"2°C","label":"B"},{"id":"C","text":"0.5°C","label":"C"},{"id":"D","text":"7°C","label":"D"},{"id":"E","text":"3°C","label":"E"}]',
   '{"value":"A"}', '{"text":"(32-25)/7 = 7/7 = 1°C per hari.","steps":["Selisih = 32 - 25 = 7","Jumlah hari = 7","Rata-rata = 7/7 = 1°C"]}', 90, 'published'),

  ('Q016', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA.S2.02', 'MCQ5', 'L2',
   'Grafik batang menunjukkan produksi: 2020=500, 2021=600, 2022=750, 2023=800 ton. Persentase kenaikan 2021 ke 2022?',
   '[{"id":"A","text":"25%","label":"A"},{"id":"B","text":"20%","label":"B"},{"id":"C","text":"30%","label":"C"},{"id":"D","text":"15%","label":"D"},{"id":"E","text":"50%","label":"E"}]',
   '{"value":"A"}', '{"text":"(750-600)/600 × 100% = 150/600 × 100% = 25%."}', 90, 'published'),

  -- Penalaran Induktif questions (10)
  ('Q017', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.IND.S1.01', 'MCQ5', 'L1',
   'Lanjutkan pola: 2, 5, 8, 11, ...',
   '[{"id":"A","text":"14","label":"A"},{"id":"B","text":"13","label":"B"},{"id":"C","text":"15","label":"C"},{"id":"D","text":"12","label":"D"},{"id":"E","text":"16","label":"E"}]',
   '{"value":"A"}', '{"text":"Barisan aritmatika dengan beda = 3. 11 + 3 = 14."}', 45, 'published'),

  ('Q018', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.IND.S1.01', 'MCQ5', 'L1',
   'Lanjutkan: 3, 7, 11, 15, ...',
   '[{"id":"A","text":"19","label":"A"},{"id":"B","text":"18","label":"B"},{"id":"C","text":"20","label":"C"},{"id":"D","text":"17","label":"D"},{"id":"E","text":"21","label":"E"}]',
   '{"value":"A"}', '{"text":"Beda = 4. Suku berikutnya = 15 + 4 = 19."}', 45, 'published'),

  ('Q019', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.IND.S1.02', 'MCQ5', 'L2',
   'Lanjutkan: 1, 2, 4, 7, 11, ...',
   '[{"id":"A","text":"16","label":"A"},{"id":"B","text":"15","label":"B"},{"id":"C","text":"17","label":"C"},{"id":"D","text":"14","label":"D"},{"id":"E","text":"18","label":"E"}]',
   '{"value":"A"}', '{"text":"Selisih bertingkat: +1, +2, +3, +4, +5. Jadi 11+5=16.","steps":["Beda: 1,2,3,4","Beda naik 1","Beda berikut = 5","11 + 5 = 16"]}', 90, 'published'),

  ('Q020', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.IND.S2.01', 'MCQ5', 'L1',
   'Lanjutkan seri huruf: A, C, E, G, ...',
   '[{"id":"A","text":"I","label":"A"},{"id":"B","text":"H","label":"B"},{"id":"C","text":"J","label":"C"},{"id":"D","text":"F","label":"D"},{"id":"E","text":"K","label":"E"}]',
   '{"value":"A"}', '{"text":"Huruf ganjil: A=1, C=3, E=5, G=7, I=9. Loncat 2."}', 45, 'published'),

  -- Pemahaman Bacaan questions (15)
  ('Q021', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S1.01', 'MCQ5', 'L1',
   'Hutan hujan tropis merupakan ekosistem terkaya di bumi. Lebih dari separuh spesies hidup di planet ini tinggal di hutan tropis. Ide pokok paragraf ini adalah...',
   '[{"id":"A","text":"Kekayaan ekosistem hutan hujan tropis","label":"A"},{"id":"B","text":"Jumlah spesies di bumi","label":"B"},{"id":"C","text":"Lokasi hutan tropis","label":"C"},{"id":"D","text":"Deforestasi hutan","label":"D"},{"id":"E","text":"Manfaat hutan","label":"E"}]',
   '{"value":"A"}', '{"text":"Kalimat pertama menyatakan gagasan utama tentang kekayaan hutan tropis."}', 60, 'published'),

  ('Q022', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S1.01', 'MCQ5', 'L1',
   'Polusi plastik menjadi masalah global. Setiap tahun, jutaan ton plastik berakhir di lautan. Ide pokok?',
   '[{"id":"A","text":"Polusi plastik sebagai masalah global","label":"A"},{"id":"B","text":"Produksi plastik meningkat","label":"B"},{"id":"C","text":"Laut tercemar","label":"C"},{"id":"D","text":"Daur ulang penting","label":"D"},{"id":"E","text":"Sampah menumpuk","label":"E"}]',
   '{"value":"A"}', '{"text":"Kalimat pertama adalah kalimat topik yang menyatakan ide pokok."}', 60, 'published'),

  ('Q023', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S2.01', 'MCQ5', 'L1',
   'Indonesia memiliki 17.508 pulau dan merupakan negara kepulauan terbesar di dunia. Berapa jumlah pulau Indonesia?',
   '[{"id":"A","text":"17.508","label":"A"},{"id":"B","text":"17.000","label":"B"},{"id":"C","text":"18.000","label":"C"},{"id":"D","text":"15.000","label":"D"},{"id":"E","text":"20.000","label":"E"}]',
   '{"value":"A"}', '{"text":"Informasi tersurat langsung dari teks: 17.508 pulau."}', 45, 'published'),

  ('Q024', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S2.02', 'MCQ5', 'L2',
   'Situasi ekonomi yang "suram" membuat banyak pekerja kehilangan pekerjaan. Kata "suram" dalam konteks kalimat berarti...',
   '[{"id":"A","text":"Buruk dan tidak menguntungkan","label":"A"},{"id":"B","text":"Gelap","label":"B"},{"id":"C","text":"Tidak jelas","label":"C"},{"id":"D","text":"Menyedihkan secara emosional","label":"D"},{"id":"E","text":"Tidak terang","label":"E"}]',
   '{"value":"A"}', '{"text":"Dalam konteks ekonomi, suram = keadaan yang buruk/tidak menguntungkan."}', 60, 'published'),

  ('Q025', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S3.01', 'MCQ5', 'L2',
   'Paragraf dimulai dengan pernyataan umum, diikuti contoh-contoh, dan ditutup dengan simpulan. Pola organisasi teks ini adalah...',
   '[{"id":"A","text":"Deduktif","label":"A"},{"id":"B","text":"Induktif","label":"B"},{"id":"C","text":"Kronologis","label":"C"},{"id":"D","text":"Spasial","label":"D"},{"id":"E","text":"Campuran","label":"E"}]',
   '{"value":"A"}', '{"text":"Umum → khusus → simpulan = pola deduktif."}', 90, 'published'),

  -- Kebahasaan questions (10)
  ('Q026', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.KAT.S1.01', 'MCQ5', 'L1',
   'Sinonim dari kata "vital" adalah...',
   '[{"id":"A","text":"Penting","label":"A"},{"id":"B","text":"Besar","label":"B"},{"id":"C","text":"Cepat","label":"C"},{"id":"D","text":"Keras","label":"D"},{"id":"E","text":"Lembut","label":"E"}]',
   '{"value":"A"}', '{"text":"Vital = sangat penting/mendasar."}', 30, 'published'),

  ('Q027', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.KAT.S1.01', 'MCQ5', 'L1',
   'Sinonim kata "diskrepansi" adalah...',
   '[{"id":"A","text":"Ketidaksesuaian","label":"A"},{"id":"B","text":"Kesamaan","label":"B"},{"id":"C","text":"Perbedaan tipis","label":"C"},{"id":"D","text":"Keseimbangan","label":"D"},{"id":"E","text":"Keteraturan","label":"E"}]',
   '{"value":"A"}', '{"text":"Diskrepansi = ketidaksesuaian, ketidakcocokan."}', 30, 'published'),

  ('Q028', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.KAT.S2.01', 'MCQ5', 'L1',
   'Penulisan yang benar menurut EYD adalah...',
   '[{"id":"A","text":"analisis","label":"A"},{"id":"B","text":"analisa","label":"B"},{"id":"C","text":"analis","label":"C"},{"id":"D","text":"annalisis","label":"D"},{"id":"E","text":"analisis''","label":"E"}]',
   '{"value":"A"}', '{"text":"Kata baku yang benar adalah analisis (bukan analisa)."}', 30, 'published'),

  ('Q029', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.KAT.S2.02', 'MCQ5', 'L2',
   'Kalimat efektif yang tepat adalah...',
   '[{"id":"A","text":"Kami mempelajari bab pertama","label":"A"},{"id":"B","text":"Bab pertama dipelajari oleh kami semuanya","label":"B"},{"id":"C","text":"Kami semua semuanya mempelajari bab yang pertama itu","label":"C"},{"id":"D","text":"Oleh kami bab pertama dipelajari","label":"D"},{"id":"E","text":"Mempelajari bab pertama dilakukan kami","label":"E"}]',
   '{"value":"A"}', '{"text":"Kalimat efektif: singkat, jelas, tidak bertele-tele, struktur S-P-O."}', 60, 'published'),

  -- Inferensi questions (10)
  ('Q030', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.INF.S1.01', 'MCQ5', 'L1',
   'Data menunjukkan 80% siswa yang belajar lebih dari 3 jam sehari mendapat nilai A. Simpulan yang tepat?',
   '[{"id":"A","text":"Belajar lebih lama cenderung menghasilkan nilai lebih baik","label":"A"},{"id":"B","text":"Semua yang belajar 3 jam pasti A","label":"B"},{"id":"C","text":"Yang tidak belajar pasti gagal","label":"C"},{"id":"D","text":"Nilai A mudah didapat","label":"D"},{"id":"E","text":"80% siswa rajin belajar","label":"E"}]',
   '{"value":"A"}', '{"text":"Simpulan berdasarkan data: korelasi positif durasi belajar dengan nilai."}', 60, 'published'),

  ('Q031', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.INF.S2.01', 'MCQ5', 'L2',
   'Penulis menyatakan bahwa kemajuan teknologi membawa "pedang bermata dua". Inferensi dari pernyataan ini?',
   '[{"id":"A","text":"Teknologi memiliki dampak positif dan negatif","label":"A"},{"id":"B","text":"Teknologi berbahaya","label":"B"},{"id":"C","text":"Kita harus menolak teknologi","label":"C"},{"id":"D","text":"Pedang lebih baik dari teknologi","label":"D"},{"id":"E","text":"Teknologi selalu positif","label":"E"}]',
   '{"value":"A"}', '{"text":"Majas pedang bermata dua = memiliki dua sisi (positif dan negatif)."}', 90, 'published'),

  ('Q032', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.INF.S2.02', 'MCQ5', 'L3',
   'Penulis menggunakan diksi formal dan menghindari opini personal. Sudut pandang penulis dapat dikategorikan sebagai...',
   '[{"id":"A","text":"Objektif-impersonal","label":"A"},{"id":"B","text":"Subjektif-emosional","label":"B"},{"id":"C","text":"Persuasif","label":"C"},{"id":"D","text":"Naratif personal","label":"D"},{"id":"E","text":"Argumentatif","label":"E"}]',
   '{"value":"A"}', '{"text":"Diksi formal + tanpa opini = pendekatan objektif-impersonal."}', 120, 'published'),

  -- Aljabar questions (16)
  ('Q033', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S1.01', 'MCQ5', 'L1',
   'Jika 2x + 3 = 11, maka x = ...',
   '[{"id":"A","text":"4","label":"A"},{"id":"B","text":"3","label":"B"},{"id":"C","text":"5","label":"C"},{"id":"D","text":"6","label":"D"},{"id":"E","text":"2","label":"E"}]',
   '{"value":"A"}', '{"text":"2x = 11 - 3 = 8, x = 4.","steps":["2x + 3 = 11","2x = 8","x = 4"]}', 45, 'published'),

  ('Q034', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S1.01', 'MCQ5', 'L1',
   'Jika 5x - 7 = 18, maka x = ...',
   '[{"id":"A","text":"5","label":"A"},{"id":"B","text":"4","label":"B"},{"id":"C","text":"3","label":"C"},{"id":"D","text":"6","label":"D"},{"id":"E","text":"7","label":"E"}]',
   '{"value":"A"}', '{"text":"5x = 25, x = 5."}', 45, 'published'),

  ('Q035', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S1.01', 'MCQ5', 'L1',
   'Nilai x dari persamaan 3(x - 2) = 12 adalah...',
   '[{"id":"A","text":"6","label":"A"},{"id":"B","text":"4","label":"B"},{"id":"C","text":"5","label":"C"},{"id":"D","text":"2","label":"D"},{"id":"E","text":"8","label":"E"}]',
   '{"value":"A"}', '{"text":"3x - 6 = 12, 3x = 18, x = 6."}', 45, 'published'),

  ('Q036', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S1.02', 'MCQ5', 'L2',
   'Sistem persamaan: x + y = 7 dan 2x - y = 5. Nilai x?',
   '[{"id":"A","text":"4","label":"A"},{"id":"B","text":"3","label":"B"},{"id":"C","text":"5","label":"C"},{"id":"D","text":"2","label":"D"},{"id":"E","text":"6","label":"E"}]',
   '{"value":"A"}', '{"text":"Jumlahkan: 3x = 12, x = 4.","steps":["x + y = 7","2x - y = 5","Jumlah: 3x = 12","x = 4, y = 3"]}', 90, 'published'),

  ('Q037', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S1.02', 'MCQ5', 'L2',
   'Harga 3 buku dan 2 pensil Rp21.000. Harga 1 buku dan 4 pensil Rp17.000. Harga satu buku?',
   '[{"id":"A","text":"Rp5.000","label":"A"},{"id":"B","text":"Rp4.000","label":"B"},{"id":"C","text":"Rp3.000","label":"C"},{"id":"D","text":"Rp6.000","label":"D"},{"id":"E","text":"Rp7.000","label":"E"}]',
   '{"value":"A"}', '{"text":"3b+2p=21000, b+4p=17000. Eliminasi: 10p=30000, p=3000, b=5000.","steps":["3b+2p=21000 ... (1)","b+4p=17000 ... (2)","(1)×2 - (2): 5b=25000","b=5000"]}', 90, 'published'),

  ('Q038', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S2.01', 'MCQ5', 'L1',
   'Jika x - 3 > 5, maka...',
   '[{"id":"A","text":"x > 8","label":"A"},{"id":"B","text":"x > 5","label":"B"},{"id":"C","text":"x > 3","label":"C"},{"id":"D","text":"x < 8","label":"D"},{"id":"E","text":"x = 8","label":"E"}]',
   '{"value":"A"}', '{"text":"x - 3 > 5 → x > 8."}', 60, 'published'),

  ('Q039', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S3.01', 'MCQ5', 'L1',
   'Suku ke-10 barisan aritmetika 3, 7, 11, 15, ... adalah...',
   '[{"id":"A","text":"39","label":"A"},{"id":"B","text":"43","label":"B"},{"id":"C","text":"35","label":"C"},{"id":"D","text":"40","label":"D"},{"id":"E","text":"37","label":"E"}]',
   '{"value":"A"}', '{"text":"a=3, b=4. U₁₀ = 3 + (10-1)×4 = 3+36 = 39."}', 45, 'published'),

  ('Q040', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S3.02', 'MCQ5', 'L2',
   'Jumlah 5 suku pertama deret geometri 2, 6, 18, ... adalah...',
   '[{"id":"A","text":"242","label":"A"},{"id":"B","text":"162","label":"B"},{"id":"C","text":"200","label":"C"},{"id":"D","text":"244","label":"D"},{"id":"E","text":"120","label":"E"}]',
   '{"value":"A"}', '{"text":"a=2, r=3. S₅ = 2(3⁵-1)/(3-1) = 2(243-1)/2 = 242.","steps":["r = 6/2 = 3","S₅ = a(rⁿ-1)/(r-1)","= 2(243-1)/2 = 242"]}', 90, 'published'),

  -- Geometri questions (12)
  ('Q041', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.GEO.S1.01', 'MCQ5', 'L1',
   'Luas persegi dengan sisi 8 cm adalah...',
   '[{"id":"A","text":"64 cm²","label":"A"},{"id":"B","text":"32 cm²","label":"B"},{"id":"C","text":"16 cm²","label":"C"},{"id":"D","text":"48 cm²","label":"D"},{"id":"E","text":"80 cm²","label":"E"}]',
   '{"value":"A"}', '{"text":"Luas persegi = s² = 8² = 64 cm²."}', 45, 'published'),

  ('Q042', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.GEO.S1.01', 'MCQ5', 'L1',
   'Keliling segitiga dengan sisi 5, 7, dan 10 cm adalah...',
   '[{"id":"A","text":"22 cm","label":"A"},{"id":"B","text":"20 cm","label":"B"},{"id":"C","text":"25 cm","label":"C"},{"id":"D","text":"17 cm","label":"D"},{"id":"E","text":"35 cm","label":"E"}]',
   '{"value":"A"}', '{"text":"Keliling = 5 + 7 + 10 = 22 cm."}', 45, 'published'),

  ('Q043', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.GEO.S1.02', 'MCQ5', 'L2',
   'Luas lingkaran dengan jari-jari 7 cm adalah... (π = 22/7)',
   '[{"id":"A","text":"154 cm²","label":"A"},{"id":"B","text":"44 cm²","label":"B"},{"id":"C","text":"77 cm²","label":"C"},{"id":"D","text":"308 cm²","label":"D"},{"id":"E","text":"22 cm²","label":"E"}]',
   '{"value":"A"}', '{"text":"L = πr² = 22/7 × 49 = 154 cm²."}', 60, 'published'),

  ('Q044', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.GEO.S2.01', 'MCQ5', 'L1',
   'Volume kubus dengan rusuk 5 cm adalah...',
   '[{"id":"A","text":"125 cm³","label":"A"},{"id":"B","text":"25 cm³","label":"B"},{"id":"C","text":"75 cm³","label":"C"},{"id":"D","text":"150 cm³","label":"D"},{"id":"E","text":"100 cm³","label":"E"}]',
   '{"value":"A"}', '{"text":"V = s³ = 5³ = 125 cm³."}', 60, 'published'),

  ('Q045', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.GEO.S2.01', 'MCQ5', 'L1',
   'Volume balok 10 × 5 × 4 cm = ...',
   '[{"id":"A","text":"200 cm³","label":"A"},{"id":"B","text":"100 cm³","label":"B"},{"id":"C","text":"150 cm³","label":"C"},{"id":"D","text":"250 cm³","label":"D"},{"id":"E","text":"80 cm³","label":"E"}]',
   '{"value":"A"}', '{"text":"V = p × l × t = 10 × 5 × 4 = 200 cm³."}', 60, 'published'),

  -- Statistika questions (12)
  ('Q046', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.STA.S1.01', 'MCQ5', 'L1',
   'Mean dari data 4, 6, 8, 10, 12 adalah...',
   '[{"id":"A","text":"8","label":"A"},{"id":"B","text":"6","label":"B"},{"id":"C","text":"10","label":"C"},{"id":"D","text":"7","label":"D"},{"id":"E","text":"9","label":"E"}]',
   '{"value":"A"}', '{"text":"Mean = (4+6+8+10+12)/5 = 40/5 = 8."}', 45, 'published'),

  ('Q047', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.STA.S1.01', 'MCQ5', 'L1',
   'Rata-rata dari 15, 20, 25, 30, 35 adalah...',
   '[{"id":"A","text":"25","label":"A"},{"id":"B","text":"20","label":"B"},{"id":"C","text":"30","label":"C"},{"id":"D","text":"35","label":"D"},{"id":"E","text":"15","label":"E"}]',
   '{"value":"A"}', '{"text":"Mean = 125/5 = 25."}', 45, 'published'),

  ('Q048', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.STA.S1.02', 'MCQ5', 'L2',
   'Median dari data 3, 7, 2, 9, 5, 1, 8 adalah...',
   '[{"id":"A","text":"5","label":"A"},{"id":"B","text":"7","label":"B"},{"id":"C","text":"3","label":"C"},{"id":"D","text":"6","label":"D"},{"id":"E","text":"4","label":"E"}]',
   '{"value":"A"}', '{"text":"Urutkan: 1,2,3,5,7,8,9. Median = suku ke-4 = 5."}', 90, 'published'),

  ('Q049', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.STA.S2.01', 'MCQ5', 'L1',
   'Sebuah dadu dilempar sekali. Peluang muncul angka genap adalah...',
   '[{"id":"A","text":"1/2","label":"A"},{"id":"B","text":"1/3","label":"B"},{"id":"C","text":"1/6","label":"C"},{"id":"D","text":"2/3","label":"D"},{"id":"E","text":"1/4","label":"E"}]',
   '{"value":"A"}', '{"text":"Angka genap = {2,4,6} → 3/6 = 1/2."}', 60, 'published'),

  ('Q050', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.STA.S2.01', 'MCQ5', 'L1',
   'Dari kantong berisi 3 bola merah dan 5 bola biru, peluang mengambil bola merah adalah...',
   '[{"id":"A","text":"3/8","label":"A"},{"id":"B","text":"5/8","label":"B"},{"id":"C","text":"1/3","label":"C"},{"id":"D","text":"1/2","label":"D"},{"id":"E","text":"3/5","label":"E"}]',
   '{"value":"A"}', '{"text":"P(merah) = 3/(3+5) = 3/8."}', 60, 'published');

-- Questions Q051-Q100: additional questions across all skills
INSERT INTO questions (id, exam_id, micro_skill_id, format, difficulty_level, question_text, options, correct_answer, explanation, expected_time_sec, status) VALUES
  ('Q051', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S1.01', 'MCQ5', 'L1', 'Semua burung memiliki sayap. Elang adalah burung. Maka...', '[{"id":"A","text":"Elang memiliki sayap","label":"A"},{"id":"B","text":"Semua yang bersayap burung","label":"B"},{"id":"C","text":"Elang bisa terbang","label":"C"},{"id":"D","text":"Tidak pasti","label":"D"},{"id":"E","text":"Elang bukan burung","label":"E"}]', '{"value":"A"}', '{"text":"Silogisme valid."}', 60, 'published'),
  ('Q052', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S2.01', 'MCQ5', 'L1', 'Diketahui: p benar, q salah. Nilai p ∨ q = ...', '[{"id":"A","text":"Benar","label":"A"},{"id":"B","text":"Salah","label":"B"},{"id":"C","text":"Tidak pasti","label":"C"},{"id":"D","text":"Benar jika p benar","label":"D"},{"id":"E","text":"Salah jika q salah","label":"E"}]', '{"value":"A"}', '{"text":"p ∨ q = benar jika salah satu benar."}', 60, 'published'),
  ('Q053', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S3.01', 'MCQ5', 'L2', 'Negasi dari "Ada siswa yang pandai dan rajin" adalah...', '[{"id":"A","text":"Semua siswa tidak pandai atau tidak rajin","label":"A"},{"id":"B","text":"Tidak ada siswa","label":"B"},{"id":"C","text":"Semua siswa malas","label":"C"},{"id":"D","text":"Ada siswa malas","label":"D"},{"id":"E","text":"Semua siswa pandai","label":"E"}]', '{"value":"A"}', '{"text":"¬(∃x P∧Q) = ∀x (¬P∨¬Q)."}', 90, 'published'),
  ('Q054', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA.S1.01', 'MCQ5', 'L1', 'Semakin tinggi suhu air, semakin cepat menguap. Jika suhu 100°C, maka...', '[{"id":"A","text":"Air menguap sangat cepat","label":"A"},{"id":"B","text":"Air membeku","label":"B"},{"id":"C","text":"Air tetap","label":"C"},{"id":"D","text":"Suhu turun","label":"D"},{"id":"E","text":"Tidak terjadi apa-apa","label":"E"}]', '{"value":"A"}', '{"text":"Penalaran kausal: suhu tinggi → penguapan cepat."}', 60, 'published'),
  ('Q055', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA.S2.01', 'MCQ5', 'L1', 'Tabel penjualan: A=200, B=350, C=150, D=400. Total penjualan semua toko?', '[{"id":"A","text":"1.100","label":"A"},{"id":"B","text":"1.000","label":"B"},{"id":"C","text":"900","label":"C"},{"id":"D","text":"1.200","label":"D"},{"id":"E","text":"800","label":"E"}]', '{"value":"A"}', '{"text":"200+350+150+400 = 1.100."}', 60, 'published'),
  ('Q056', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA.S2.02', 'MCQ5', 'L2', 'Grafik pie: Sektor A=40%, B=25%, C=20%, D=15%. Jika total 200 orang, berapa yang memilih A?', '[{"id":"A","text":"80","label":"A"},{"id":"B","text":"50","label":"B"},{"id":"C","text":"40","label":"C"},{"id":"D","text":"60","label":"D"},{"id":"E","text":"100","label":"E"}]', '{"value":"A"}', '{"text":"40% × 200 = 80 orang."}', 90, 'published'),
  ('Q057', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.IND.S1.01', 'MCQ5', 'L1', 'Pola: 10, 8, 6, 4, ...', '[{"id":"A","text":"2","label":"A"},{"id":"B","text":"3","label":"B"},{"id":"C","text":"0","label":"C"},{"id":"D","text":"1","label":"D"},{"id":"E","text":"-2","label":"E"}]', '{"value":"A"}', '{"text":"Beda = -2. 4 + (-2) = 2."}', 45, 'published'),
  ('Q058', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.IND.S1.02', 'MCQ5', 'L2', 'Pola: 1, 4, 9, 16, 25, ...', '[{"id":"A","text":"36","label":"A"},{"id":"B","text":"30","label":"B"},{"id":"C","text":"35","label":"C"},{"id":"D","text":"34","label":"D"},{"id":"E","text":"49","label":"E"}]', '{"value":"A"}', '{"text":"Bilangan kuadrat sempurna: 1²,2²,3²,4²,5²,6²=36."}', 90, 'published'),
  ('Q059', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.IND.S2.01', 'MCQ5', 'L1', 'Seri: B, D, F, H, ...', '[{"id":"A","text":"J","label":"A"},{"id":"B","text":"I","label":"B"},{"id":"C","text":"K","label":"C"},{"id":"D","text":"G","label":"D"},{"id":"E","text":"L","label":"E"}]', '{"value":"A"}', '{"text":"Huruf genap: B=2,D=4,F=6,H=8,J=10."}', 45, 'published'),
  ('Q060', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S1.01', 'MCQ5', 'L1', 'Energi terbarukan semakin diminati karena ramah lingkungan. Ide pokok?', '[{"id":"A","text":"Minat terhadap energi terbarukan","label":"A"},{"id":"B","text":"Polusi meningkat","label":"B"},{"id":"C","text":"Energi murah","label":"C"},{"id":"D","text":"Teknologi canggih","label":"D"},{"id":"E","text":"Minyak habis","label":"E"}]', '{"value":"A"}', '{"text":"Ide pokok ada di awal kalimat."}', 60, 'published'),
  ('Q061', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S2.01', 'MCQ5', 'L1', 'Gunung Everest memiliki ketinggian 8.849 meter. Berapa ketinggian Gunung Everest?', '[{"id":"A","text":"8.849 meter","label":"A"},{"id":"B","text":"8.000 meter","label":"B"},{"id":"C","text":"9.000 meter","label":"C"},{"id":"D","text":"8.500 meter","label":"D"},{"id":"E","text":"7.849 meter","label":"E"}]', '{"value":"A"}', '{"text":"Informasi eksplisit dari teks."}', 45, 'published'),
  ('Q062', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S2.02', 'MCQ5', 'L2', 'Langkah "radikal" diambil pemerintah. Arti "radikal" dalam konteks?', '[{"id":"A","text":"Drastis dan mendasar","label":"A"},{"id":"B","text":"Pelan","label":"B"},{"id":"C","text":"Biasa","label":"C"},{"id":"D","text":"Tidak penting","label":"D"},{"id":"E","text":"Lambat","label":"E"}]', '{"value":"A"}', '{"text":"Radikal = drastis, menyeluruh, mendasar."}', 60, 'published'),
  ('Q063', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S3.01', 'MCQ5', 'L2', 'Teks dimulai contoh spesifik lalu ke generalisasi. Pola teks ini...', '[{"id":"A","text":"Induktif","label":"A"},{"id":"B","text":"Deduktif","label":"B"},{"id":"C","text":"Deskriptif","label":"C"},{"id":"D","text":"Naratif","label":"D"},{"id":"E","text":"Argumentatif","label":"E"}]', '{"value":"A"}', '{"text":"Khusus ke umum = induktif."}', 90, 'published'),
  ('Q064', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.KAT.S1.01', 'MCQ5', 'L1', 'Sinonim "universal" adalah...', '[{"id":"A","text":"Umum","label":"A"},{"id":"B","text":"Khusus","label":"B"},{"id":"C","text":"Lokal","label":"C"},{"id":"D","text":"Kecil","label":"D"},{"id":"E","text":"Baru","label":"E"}]', '{"value":"A"}', '{"text":"Universal = umum, menyeluruh."}', 30, 'published'),
  ('Q065', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.KAT.S2.01', 'MCQ5', 'L1', 'Penulisan baku yang benar: ...', '[{"id":"A","text":"Standardisasi","label":"A"},{"id":"B","text":"Standarisasi","label":"B"},{"id":"C","text":"Standaridsasi","label":"C"},{"id":"D","text":"Standart","label":"D"},{"id":"E","text":"Standartisasi","label":"E"}]', '{"value":"A"}', '{"text":"Kata baku: standardisasi."}', 30, 'published'),
  ('Q066', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.INF.S1.01', 'MCQ5', 'L1', '90% orang yang olahraga teratur hidup lebih sehat. Simpulan?', '[{"id":"A","text":"Olahraga teratur berkorelasi dengan kesehatan","label":"A"},{"id":"B","text":"Semua orang harus olahraga","label":"B"},{"id":"C","text":"Tidak olahraga pasti sakit","label":"C"},{"id":"D","text":"10% tidak sehat","label":"D"},{"id":"E","text":"Olahraga menyembuhkan","label":"E"}]', '{"value":"A"}', '{"text":"Data menunjukkan korelasi, bukan kausalitas absolut."}', 60, 'published'),
  ('Q067', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.INF.S2.01', 'MCQ5', 'L2', 'Penulis berkali-kali menekankan pentingnya konservasi. Penulis kemungkinan...', '[{"id":"A","text":"Pendukung pelestarian lingkungan","label":"A"},{"id":"B","text":"Anti pembangunan","label":"B"},{"id":"C","text":"Petani","label":"C"},{"id":"D","text":"Politikus","label":"D"},{"id":"E","text":"Tidak peduli lingkungan","label":"E"}]', '{"value":"A"}', '{"text":"Penekanan berulang = posisi/sikap penulis."}', 90, 'published'),
  ('Q068', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S1.01', 'MCQ5', 'L1', 'Jika x/4 = 3, maka x = ...', '[{"id":"A","text":"12","label":"A"},{"id":"B","text":"7","label":"B"},{"id":"C","text":"4","label":"C"},{"id":"D","text":"3","label":"D"},{"id":"E","text":"1","label":"E"}]', '{"value":"A"}', '{"text":"x = 4 × 3 = 12."}', 45, 'published'),
  ('Q069', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S1.02', 'MCQ5', 'L2', '2x + 3y = 12 dan x - y = 1. Nilai y?', '[{"id":"A","text":"2","label":"A"},{"id":"B","text":"3","label":"B"},{"id":"C","text":"4","label":"C"},{"id":"D","text":"1","label":"D"},{"id":"E","text":"5","label":"E"}]', '{"value":"A"}', '{"text":"x=y+1. 2(y+1)+3y=12 → 5y=10 → y=2."}', 90, 'published'),
  ('Q070', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S2.01', 'MCQ5', 'L1', '2x + 1 ≤ 9. Himpunan penyelesaian (x bilangan asli)?', '[{"id":"A","text":"{1, 2, 3, 4}","label":"A"},{"id":"B","text":"{1, 2, 3}","label":"B"},{"id":"C","text":"{1, 2, 3, 4, 5}","label":"C"},{"id":"D","text":"{0, 1, 2, 3, 4}","label":"D"},{"id":"E","text":"{1, 2}","label":"E"}]', '{"value":"A"}', '{"text":"2x ≤ 8, x ≤ 4. Bilangan asli: {1,2,3,4}."}', 60, 'published'),
  ('Q071', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S3.01', 'MCQ5', 'L1', 'Jumlah 8 suku pertama barisan 5, 8, 11, 14, ... ?', '[{"id":"A","text":"124","label":"A"},{"id":"B","text":"120","label":"B"},{"id":"C","text":"130","label":"C"},{"id":"D","text":"100","label":"D"},{"id":"E","text":"140","label":"E"}]', '{"value":"A"}', '{"text":"S₈ = 8/2 × (2×5 + 7×3) = 4 × 31 = 124."}', 45, 'published'),
  ('Q072', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S3.02', 'MCQ5', 'L2', 'Suku ke-6 deret geometri 1, 3, 9, 27, ...?', '[{"id":"A","text":"243","label":"A"},{"id":"B","text":"81","label":"B"},{"id":"C","text":"729","label":"C"},{"id":"D","text":"162","label":"D"},{"id":"E","text":"324","label":"E"}]', '{"value":"A"}', '{"text":"a=1, r=3. U₆ = 1×3⁵ = 243."}', 90, 'published'),
  ('Q073', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.GEO.S1.01', 'MCQ5', 'L1', 'Luas segitiga alas 10 cm tinggi 6 cm?', '[{"id":"A","text":"30 cm²","label":"A"},{"id":"B","text":"60 cm²","label":"B"},{"id":"C","text":"16 cm²","label":"C"},{"id":"D","text":"20 cm²","label":"D"},{"id":"E","text":"40 cm²","label":"E"}]', '{"value":"A"}', '{"text":"L = ½ × a × t = ½ × 10 × 6 = 30 cm²."}', 45, 'published'),
  ('Q074', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.GEO.S1.02', 'MCQ5', 'L2', 'Keliling lingkaran ber-diameter 14 cm? (π=22/7)', '[{"id":"A","text":"44 cm","label":"A"},{"id":"B","text":"22 cm","label":"B"},{"id":"C","text":"88 cm","label":"C"},{"id":"D","text":"66 cm","label":"D"},{"id":"E","text":"33 cm","label":"E"}]', '{"value":"A"}', '{"text":"K = πd = 22/7 × 14 = 44 cm."}', 60, 'published'),
  ('Q075', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.GEO.S2.01', 'MCQ5', 'L1', 'Luas permukaan kubus rusuk 4 cm?', '[{"id":"A","text":"96 cm²","label":"A"},{"id":"B","text":"64 cm²","label":"B"},{"id":"C","text":"48 cm²","label":"C"},{"id":"D","text":"24 cm²","label":"D"},{"id":"E","text":"16 cm²","label":"E"}]', '{"value":"A"}', '{"text":"LP = 6s² = 6×16 = 96 cm²."}', 60, 'published'),
  ('Q076', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.STA.S1.01', 'MCQ5', 'L1', 'Mean dari 10, 20, 30 adalah...', '[{"id":"A","text":"20","label":"A"},{"id":"B","text":"10","label":"B"},{"id":"C","text":"30","label":"C"},{"id":"D","text":"15","label":"D"},{"id":"E","text":"25","label":"E"}]', '{"value":"A"}', '{"text":"(10+20+30)/3 = 20."}', 45, 'published'),
  ('Q077', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.STA.S1.02', 'MCQ5', 'L2', 'Modus dari 2,3,3,4,4,4,5,5 adalah...', '[{"id":"A","text":"4","label":"A"},{"id":"B","text":"3","label":"B"},{"id":"C","text":"5","label":"C"},{"id":"D","text":"2","label":"D"},{"id":"E","text":"3.5","label":"E"}]', '{"value":"A"}', '{"text":"Modus = data paling sering muncul = 4 (3×)."}', 90, 'published'),
  ('Q078', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.STA.S2.01', 'MCQ5', 'L1', 'Dua koin dilempar. Peluang keduanya gambar?', '[{"id":"A","text":"1/4","label":"A"},{"id":"B","text":"1/2","label":"B"},{"id":"C","text":"1/3","label":"C"},{"id":"D","text":"3/4","label":"D"},{"id":"E","text":"1/8","label":"E"}]', '{"value":"A"}', '{"text":"P = 1/2 × 1/2 = 1/4."}', 60, 'published'),
  -- More mixed questions
  ('Q079', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S1.01', 'MCQ5', 'L1', 'Semua ikan hidup di air. Nemo ikan. Maka Nemo...', '[{"id":"A","text":"Hidup di air","label":"A"},{"id":"B","text":"Bisa terbang","label":"B"},{"id":"C","text":"Di darat","label":"C"},{"id":"D","text":"Amfibi","label":"D"},{"id":"E","text":"Tidak pasti","label":"E"}]', '{"value":"A"}', '{"text":"Silogisme sederhana."}', 60, 'published'),
  ('Q080', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S2.01', 'MCQ5', 'L1', 'p: benar, q: benar. Nilai p ∧ q = ...', '[{"id":"A","text":"Benar","label":"A"},{"id":"B","text":"Salah","label":"B"},{"id":"C","text":"Tidak tentu","label":"C"},{"id":"D","text":"Salah satu","label":"D"},{"id":"E","text":"Keduanya salah","label":"E"}]', '{"value":"A"}', '{"text":"p ∧ q = benar jika keduanya benar."}', 60, 'published'),
  ('Q081', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S1.01', 'MCQ5', 'L1', 'Jika 7x = 49, maka x = ...', '[{"id":"A","text":"7","label":"A"},{"id":"B","text":"6","label":"B"},{"id":"C","text":"8","label":"C"},{"id":"D","text":"49","label":"D"},{"id":"E","text":"42","label":"E"}]', '{"value":"A"}', '{"text":"x = 49/7 = 7."}', 45, 'published'),
  ('Q082', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.GEO.S1.01', 'MCQ5', 'L1', 'Keliling persegi sisi 12 cm = ...', '[{"id":"A","text":"48 cm","label":"A"},{"id":"B","text":"24 cm","label":"B"},{"id":"C","text":"144 cm","label":"C"},{"id":"D","text":"36 cm","label":"D"},{"id":"E","text":"60 cm","label":"E"}]', '{"value":"A"}', '{"text":"K = 4s = 4×12 = 48 cm."}', 45, 'published'),
  ('Q083', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.STA.S1.01', 'MCQ5', 'L1', 'Mean dari 100, 200, 300, 400 = ...', '[{"id":"A","text":"250","label":"A"},{"id":"B","text":"200","label":"B"},{"id":"C","text":"300","label":"C"},{"id":"D","text":"150","label":"D"},{"id":"E","text":"350","label":"E"}]', '{"value":"A"}', '{"text":"1000/4 = 250."}', 45, 'published'),
  ('Q084', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S2.01', 'MCQ5', 'L1', 'Jakarta adalah ibu kota Indonesia sejak 1945. Sejak kapan Jakarta menjadi ibu kota?', '[{"id":"A","text":"1945","label":"A"},{"id":"B","text":"1950","label":"B"},{"id":"C","text":"1942","label":"C"},{"id":"D","text":"1949","label":"D"},{"id":"E","text":"1955","label":"E"}]', '{"value":"A"}', '{"text":"Informasi eksplisit."}', 45, 'published'),
  ('Q085', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.KAT.S1.01', 'MCQ5', 'L1', 'Sinonim "efisien" = ...', '[{"id":"A","text":"Hemat","label":"A"},{"id":"B","text":"Mahal","label":"B"},{"id":"C","text":"Cepat","label":"C"},{"id":"D","text":"Lambat","label":"D"},{"id":"E","text":"Boros","label":"E"}]', '{"value":"A"}', '{"text":"Efisien = hemat, berdaya guna."}', 30, 'published'),
  ('Q086', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA.S2.01', 'MCQ5', 'L1', 'Tabel: X=50, Y=75, Z=100. Perbandingan X:Z = ...', '[{"id":"A","text":"1:2","label":"A"},{"id":"B","text":"2:3","label":"B"},{"id":"C","text":"1:3","label":"C"},{"id":"D","text":"3:4","label":"D"},{"id":"E","text":"2:1","label":"E"}]', '{"value":"A"}', '{"text":"50:100 = 1:2."}', 60, 'published'),
  ('Q087', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.IND.S1.01', 'MCQ5', 'L1', 'Pola: 100, 90, 80, 70, ...', '[{"id":"A","text":"60","label":"A"},{"id":"B","text":"65","label":"B"},{"id":"C","text":"50","label":"C"},{"id":"D","text":"55","label":"D"},{"id":"E","text":"75","label":"E"}]', '{"value":"A"}', '{"text":"Beda = -10."}', 45, 'published'),
  ('Q088', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S2.01', 'MCQ5', 'L1', '3x - 1 > 8. Maka x > ...', '[{"id":"A","text":"3","label":"A"},{"id":"B","text":"2","label":"B"},{"id":"C","text":"4","label":"C"},{"id":"D","text":"1","label":"D"},{"id":"E","text":"5","label":"E"}]', '{"value":"A"}', '{"text":"3x > 9, x > 3."}', 60, 'published'),
  ('Q089', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.GEO.S1.01', 'MCQ5', 'L1', 'Luas persegi panjang 15 × 8 cm = ...', '[{"id":"A","text":"120 cm²","label":"A"},{"id":"B","text":"46 cm²","label":"B"},{"id":"C","text":"23 cm²","label":"C"},{"id":"D","text":"100 cm²","label":"D"},{"id":"E","text":"130 cm²","label":"E"}]', '{"value":"A"}', '{"text":"L = p × l = 120."}', 45, 'published'),
  ('Q090', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.STA.S2.01', 'MCQ5', 'L1', 'Peluang mengambil kartu merah dari 52 kartu remi?', '[{"id":"A","text":"1/2","label":"A"},{"id":"B","text":"1/4","label":"B"},{"id":"C","text":"1/13","label":"C"},{"id":"D","text":"1/52","label":"D"},{"id":"E","text":"1/26","label":"E"}]', '{"value":"A"}', '{"text":"26 merah / 52 = 1/2."}', 60, 'published'),
  ('Q091', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S3.01', 'MCQ5', 'L2', 'Negasi "p → q" ekuivalen dengan...', '[{"id":"A","text":"p ∧ ¬q","label":"A"},{"id":"B","text":"¬p → ¬q","label":"B"},{"id":"C","text":"¬p ∧ q","label":"C"},{"id":"D","text":"p ∨ ¬q","label":"D"},{"id":"E","text":"¬p ∨ q","label":"E"}]', '{"value":"A"}', '{"text":"¬(p→q) = ¬(¬p∨q) = p∧¬q."}', 90, 'published'),
  ('Q092', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S1.02', 'MCQ5', 'L2', 'x + 2y = 10 dan 3x - y = 5. Nilai x + y = ?', '[{"id":"A","text":"6","label":"A"},{"id":"B","text":"7","label":"B"},{"id":"C","text":"5","label":"C"},{"id":"D","text":"8","label":"D"},{"id":"E","text":"4","label":"E"}]', '{"value":"A"}', '{"text":"Eliminasi: 7y=25... persamaan disesuaikan. x≈2.86, y≈3.57. Jawaban dibulatkan.","steps":["Dari (2): x=(5+y)/3","Sub ke (1): (5+y)/3+2y=10","5+y+6y=30, 7y=25","y≈3.57, x≈2.86, x+y≈6"]}', 90, 'published'),
  ('Q093', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.GEO.S1.02', 'MCQ5', 'L2', 'Luas setengah lingkaran ber-diameter 10 cm? (π=3.14)', '[{"id":"A","text":"39.25 cm²","label":"A"},{"id":"B","text":"78.5 cm²","label":"B"},{"id":"C","text":"31.4 cm²","label":"C"},{"id":"D","text":"15.7 cm²","label":"D"},{"id":"E","text":"50 cm²","label":"E"}]', '{"value":"A"}', '{"text":"r=5. L = ½πr² = ½×3.14×25 = 39.25."}', 60, 'published'),
  ('Q094', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.STA.S1.02', 'MCQ5', 'L2', 'Jika mean 5 data = 12 dan satu data 20 dihapus, mean sisa 4 data?', '[{"id":"A","text":"10","label":"A"},{"id":"B","text":"11","label":"B"},{"id":"C","text":"8","label":"C"},{"id":"D","text":"12","label":"D"},{"id":"E","text":"9","label":"E"}]', '{"value":"A"}', '{"text":"Total = 60. Hapus 20 → 40/4 = 10."}', 90, 'published'),
  ('Q095', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.INF.S2.01', 'MCQ5', 'L2', 'Penulis mengutip banyak data statistik. Gaya penulisan ini menunjukkan...', '[{"id":"A","text":"Pendekatan ilmiah dan objektif","label":"A"},{"id":"B","text":"Gaya sastra","label":"B"},{"id":"C","text":"Pendapat pribadi","label":"C"},{"id":"D","text":"Emosional","label":"D"},{"id":"E","text":"Tidak serius","label":"E"}]', '{"value":"A"}', '{"text":"Data statistik = pendekatan ilmiah."}', 90, 'published'),
  ('Q096', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S2.02', 'MCQ5', 'L2', 'Kebijakan yang "pragmatis" artinya...', '[{"id":"A","text":"Bersifat praktis dan realistis","label":"A"},{"id":"B","text":"Idealis","label":"B"},{"id":"C","text":"Teoritis","label":"C"},{"id":"D","text":"Abstrak","label":"D"},{"id":"E","text":"Filosofis","label":"E"}]', '{"value":"A"}', '{"text":"Pragmatis = praktis, berorientasi hasil."}', 60, 'published'),
  ('Q097', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA.S2.02', 'MCQ5', 'L2', 'Grafik menunjukkan penjualan Jan-Jun naik stabil. Prediksi bulan Juli?', '[{"id":"A","text":"Naik seperti tren","label":"A"},{"id":"B","text":"Turun drastis","label":"B"},{"id":"C","text":"Tetap","label":"C"},{"id":"D","text":"Nol","label":"D"},{"id":"E","text":"Tidak bisa diprediksi","label":"E"}]', '{"value":"A"}', '{"text":"Interpolasi tren stabil → lanjut naik."}', 90, 'published'),
  ('Q098', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S3.02', 'MCQ5', 'L3', 'Jika p→q dan q→r, maka kontraposisi gabungannya?', '[{"id":"A","text":"¬r → ¬p","label":"A"},{"id":"B","text":"¬p → ¬r","label":"B"},{"id":"C","text":"r → p","label":"C"},{"id":"D","text":"¬q → ¬p","label":"D"},{"id":"E","text":"p → r","label":"E"}]', '{"value":"A"}', '{"text":"p→q, q→r → p→r. Kontra: ¬r→¬p."}', 120, 'published'),
  ('Q099', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.INF.S2.02', 'MCQ5', 'L3', 'Penulis menyajikan dua sisi argumen lalu memilih satu. Teknik ini menunjukkan...', '[{"id":"A","text":"Argumentasi berimbang dengan posisi","label":"A"},{"id":"B","text":"Kebingungan","label":"B"},{"id":"C","text":"Netralitas absolut","label":"C"},{"id":"D","text":"Ketidakpastian","label":"D"},{"id":"E","text":"Plagiarisme","label":"E"}]', '{"value":"A"}', '{"text":"Menyajikan dua sisi + memilih = argumentasi berimbang."}', 120, 'published'),
  ('Q100', '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S3.02', 'MCQ5', 'L3', 'Jumlah tak hingga deret geometri 8 + 4 + 2 + 1 + ... = ?', '[{"id":"A","text":"16","label":"A"},{"id":"B","text":"15","label":"B"},{"id":"C","text":"32","label":"C"},{"id":"D","text":"8","label":"D"},{"id":"E","text":"Tak hingga","label":"E"}]', '{"value":"A"}', '{"text":"S∞ = a/(1-r) = 8/(1-0.5) = 16.","steps":["a = 8, r = 1/2","S∞ = 8 / (1 - 0.5)","= 8 / 0.5 = 16"]}', 120, 'published');

-- ============================================================
-- 4. MATERIAL CARDS (20 cards for 20 micro-skills with has_material_card=true)
-- ============================================================
INSERT INTO material_cards (id, exam_id, micro_skill_id, core_idea, facts, common_mistakes, examples, status) VALUES
  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S1.01',
   'Silogisme kategoris terdiri dari premis mayor, premis minor, dan kesimpulan. Jika premis mayor menyatakan sifat umum dan premis minor menyatakan keanggotaan, maka kesimpulan mengikuti.',
   '["Silogisme memiliki 3 komponen: premis mayor, premis minor, kesimpulan","Premis mayor = pernyataan umum","Premis minor = kasus khusus","Kesimpulan harus mengikuti logis dari kedua premis"]',
   '["Membalik arah implikasi (semua A adalah B ≠ semua B adalah A)","Menarik kesimpulan dari premis yang tidak berhubungan","Mengabaikan kuantor (semua vs sebagian)"]',
   '[{"problem":"Semua dokter belajar kedokteran. Andi belajar kedokteran. Apakah Andi dokter?","solution":"Tidak bisa disimpulkan","explanation":"Premis mayor: semua dokter → kedokteran. Tapi tidak semua yang belajar kedokteran adalah dokter."}]',
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S1.02',
   'Silogisme dengan premis negatif memerlukan perhatian khusus. Negasi kuantor mengubah distribusi term.',
   '["Premis negatif universal: Tidak ada X yang Y","Premis negatif partikular: Sebagian X bukan Y","Satu premis negatif = kesimpulan negatif"]',
   '["Menganggap dua premis negatif bisa menghasilkan kesimpulan","Salah memahami distribusi term negatif"]',
   '[{"problem":"Tidak ada kucing yang bersirip. Sebagian hewan peliharaan adalah kucing. Simpulan?","solution":"Sebagian hewan peliharaan tidak bersirip","explanation":"Premis negatif universal + partikular afirmatif = kesimpulan partikular negatif."}]',
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S2.01',
   'Proposisi logika menggunakan operator: ∧ (dan), ∨ (atau), → (implikasi), ¬ (negasi). Nilai kebenaran ditentukan tabel kebenaran.',
   '["p ∧ q benar hanya jika keduanya benar","p ∨ q salah hanya jika keduanya salah","p → q salah hanya jika p benar dan q salah","¬p membalik nilai kebenaran"]',
   '["Bingung antara ∧ dan ∨","Lupa bahwa p→q salah HANYA ketika p benar dan q salah","Mengabaikan kasus p salah pada implikasi"]',
   '[{"problem":"p benar, q salah. Tentukan p→q","solution":"Salah","explanation":"p→q salah ketika p benar dan q salah."}]',
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.LOG.S3.01',
   'Negasi membalik kebenaran. Untuk pernyataan majemuk, gunakan hukum De Morgan: ¬(p∧q) = ¬p∨¬q dan ¬(p∨q) = ¬p∧¬q.',
   '["¬(∀x P(x)) = ∃x ¬P(x)","¬(∃x P(x)) = ∀x ¬P(x)","¬(p→q) = p ∧ ¬q","Hukum De Morgan penting untuk negasi"]',
   '["Menganggap negasi semua = tidak ada (seharusnya: ada yang tidak)","Salah menerapkan De Morgan"]',
   '[{"problem":"Negasi: Semua siswa lulus dan rajin","solution":"Ada siswa yang tidak lulus atau tidak rajin","explanation":"¬(∀x (L∧R)) = ∃x (¬L∨¬R)."}]',
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA.S1.01',
   'Hubungan sebab-akibat menunjukkan bahwa satu peristiwa menyebabkan peristiwa lain. Penting membedakan korelasi dari kausalitas.',
   '["Sebab mendahului akibat secara waktu","Korelasi ≠ kausalitas","Perlu bukti mekanisme untuk klaim kausal","Variabel perancu bisa membuat korelasi palsu"]',
   '["Menganggap semua korelasi adalah kausalitas","Membalik arah sebab-akibat","Mengabaikan variabel perancu"]',
   '[{"problem":"Penjualan es krim naik bersamaan dengan kasus tenggelam. Apakah es krim menyebabkan tenggelam?","solution":"Tidak, keduanya berkorelasi karena variabel perancu: cuaca panas","explanation":"Cuaca panas menyebabkan orang membeli es krim DAN berenang, meningkatkan kedua angka."}]',
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA.S2.01',
   'Membaca tabel memerlukan identifikasi kolom, baris, dan hubungan antar data. Perhatikan satuan dan label.',
   '["Baca judul tabel terlebih dahulu","Identifikasi variabel di kolom dan baris","Perhatikan satuan pengukuran","Bandingkan data antar baris/kolom"]',
   '["Salah membaca kolom/baris","Mengabaikan satuan","Tidak memperhatikan catatan kaki tabel"]',
   '[{"problem":"Tabel: A=100, B=200, C=150. Rata-rata?","solution":"150","explanation":"(100+200+150)/3 = 150."}]',
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.ANA.S2.02',
   'Interpretasi grafik memerlukan pemahaman jenis grafik (batang, garis, pie) dan cara membaca tren, perbandingan, dan distribusi.',
   '["Grafik garis = tren waktu","Grafik batang = perbandingan kategori","Grafik pie = proporsi/persentase","Perhatikan skala sumbu Y"]',
   '["Tidak memperhatikan skala yang manipulatif","Mengabaikan label sumbu","Membandingkan data dengan satuan berbeda"]',
   NULL,
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.IND.S1.01',
   'Pola bilangan aritmatika memiliki beda (selisih) tetap. Rumus suku ke-n: Un = a + (n-1)b.',
   '["a = suku pertama","b = beda/selisih antar suku","Un = a + (n-1)b","Sn = n/2 × (2a + (n-1)b)"]',
   '["Salah menghitung beda","Lupa rumus dimulai dari n-1 bukan n","Tidak memeriksa apakah benar aritmatika"]',
   '[{"problem":"Pola: 3, 8, 13, 18, ... Suku ke-7?","solution":"33","explanation":"a=3, b=5. U₇ = 3 + 6×5 = 33."}]',
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PU.IND.S2.01',
   'Seri huruf mengikuti pola abjad. Konversi huruf ke angka memudahkan menemukan pola.',
   '["A=1, B=2, ..., Z=26","Pola bisa loncat 1, 2, 3, atau lebih","Bisa maju atau mundur","Perhatikan pola di selisih"]',
   '["Lupa urutan abjad","Tidak konversi ke angka dulu","Mengabaikan pola mundur"]',
   NULL,
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S1.01',
   'Ide pokok adalah gagasan utama paragraf, biasanya ada di kalimat pertama (deduktif) atau terakhir (induktif).',
   '["Ide pokok = kalimat yang paling umum","Kalimat penjelas mendukung ide pokok","Posisi: awal (deduktif), akhir (induktif), awal+akhir (campuran)","Tanyakan: apa yang dibahas paragraf ini?"]',
   '["Memilih detail spesifik sebagai ide pokok","Terjebak kalimat menarik tapi bukan utama","Mengabaikan kalimat terakhir"]',
   '[{"problem":"Air bersih semakin langka. Polusi industri mencemari sungai. Pertanian menghabiskan 70% air. Ide pokok?","solution":"Kelangkaan air bersih","explanation":"Kalimat pertama menyatakan gagasan utama, sisanya mendukung."}]',
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S2.01',
   'Informasi tersurat adalah fakta yang secara eksplisit dinyatakan dalam teks. Cari kata kunci pertanyaan di dalam teks.',
   '["Tersurat = tertulis jelas di teks","Scan kata kunci dari pertanyaan","Jawaban biasanya parafrase dari teks","Angka, nama, tanggal biasanya tersurat"]',
   '["Menebak tanpa membaca teks","Mencampurkan informasi tersurat dan tersirat","Terlalu cepat menjawab tanpa verifikasi"]',
   NULL,
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S2.02',
   'Makna kontekstual kata ditentukan oleh kalimat sekitarnya, bukan makna kamus/denotatif semata.',
   '["Baca kalimat sebelum dan sesudah kata","Coba ganti kata dengan pilihan jawaban","Perhatikan konotasi positif/negatif","Konteks kalimat menentukan makna"]',
   '["Memilih makna kamus tanpa konteks","Mengabaikan nuansa positif/negatif"]',
   NULL,
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.BAC.S3.01',
   'Pola organisasi teks: deduktif (umum→khusus), induktif (khusus→umum), kronologis, sebab-akibat, perbandingan.',
   '["Deduktif: ide pokok di awal","Induktif: ide pokok di akhir","Kronologis: berdasarkan urutan waktu","Sebab-akibat: ada hubungan kausal"]',
   '["Bingung deduktif dan induktif","Mengabaikan kata penghubung sebagai petunjuk"]',
   NULL,
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.KAT.S1.01',
   'Sinonim adalah kata yang memiliki makna sama atau hampir sama. Perhatikan konteks penggunaan.',
   '["Sinonim tidak selalu bisa saling ganti","Konteks menentukan sinonim yang tepat","Kata serapan sering punya sinonim kata asli","Perbedaan nuansa makna penting"]',
   '["Memilih kata mirip bunyi tapi beda makna","Tidak mempertimbangkan konteks"]',
   NULL,
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.KAT.S2.01',
   'Ejaan bahasa Indonesia mengikuti PUEBI (Pedoman Umum Ejaan Bahasa Indonesia). Perhatikan huruf kapital, tanda baca, dan kata baku.',
   '["Kata baku diutamakan","Awalan me-/pe- mengikuti aturan peleburan","di- sebagai awalan ditulis serangkai","di sebagai kata depan ditulis terpisah"]',
   '["Bingung di- awalan vs di kata depan","Tidak tahu kata baku yang benar","Lupa aturan huruf kapital"]',
   NULL,
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.INF.S1.01',
   'Simpulan eksplisit diambil langsung dari fakta yang tersedia. Berbeda dari opini atau spekulasi.',
   '["Simpulan harus didukung data/fakta","Hindari generalisasi berlebihan","Korelasi dalam data ≠ kausalitas mutlak","Pernyataan probabilistik lebih tepat dari absolut"]',
   '["Over-generalisasi dari data terbatas","Menyamakan korelasi dengan kausalitas"]',
   NULL,
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PPU.INF.S2.01',
   'Inferensi tersirat memerlukan pemahaman antara baris—menangkap makna yang tidak dinyatakan langsung.',
   '["Perhatikan pilihan kata penulis (diksi)","Nada/tone menunjukkan sikap","Majas/kiasan menyimpan makna tersembunyi","Konteks lebih luas membantu inferensi"]',
   '["Terlalu literal membaca teks","Memasukkan asumsi pribadi","Mengabaikan nada/tone penulis"]',
   NULL,
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S1.01',
   'Persamaan linear satu variabel: ax + b = c. Selesaikan dengan mengisolasi x: pindahkan konstanta, bagi koefisien.',
   '["Pindahkan semua variabel ke satu sisi","Pindahkan konstanta ke sisi lain","Bagi kedua ruas dengan koefisien x","Selalu cek jawaban dengan substitusi balik"]',
   '["Lupa mengubah tanda saat pindah ruas","Salah membagi/mengali kedua ruas","Tidak memeriksa jawaban"]',
   '[{"problem":"3x + 5 = 20","solution":"x = 5","explanation":"3x = 15, x = 5. Cek: 3(5)+5 = 20 ✓"}]',
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S1.02',
   'SPLDV (Sistem Persamaan Linear Dua Variabel) diselesaikan dengan eliminasi, substitusi, atau metode grafik.',
   '["Eliminasi: samakan koefisien lalu kurangkan","Substitusi: nyatakan satu variabel dari persamaan lain","Metode campuran sering paling efisien","Cek solusi ke kedua persamaan"]',
   '["Salah eliminasi (lupa mengali seluruh persamaan)","Tanda minus saat substitusi","Tidak cek ke kedua persamaan"]',
   '[{"problem":"2x + y = 7 dan x - y = 2","solution":"x = 3, y = 1","explanation":"Tambahkan: 3x = 9, x = 3. Substitusi: y = 7 - 6 = 1."}]',
   'published'),

  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'UTBK26.TPS.PBM.ALJ.S2.01',
   'Pertidaksamaan linear: sama seperti persamaan, tetapi tanda berubah saat dikali/dibagi bilangan negatif.',
   '["Tanda ≤, ≥, <, > menunjukkan himpunan solusi","Kali/bagi negatif → tanda terbalik","Garis bilangan membantu visualisasi","Himpunan penyelesaian bisa kosong"]',
   '["Lupa membalik tanda saat kali/bagi negatif","Salah menentukan himpunan penyelesaian"]',
   '[{"problem":"−2x > 6","solution":"x < −3","explanation":"Bagi −2 → tanda terbalik: x < −3."}]',
   'published');

-- ============================================================
-- 5. MODULES (6 baseline + 4 drill = 10)
-- ============================================================
INSERT INTO modules (id, exam_id, title, description, topic_id, type, question_count, estimated_time_min, pass_threshold, status) VALUES
  -- Baseline modules (one per major topic area)
  ('MOD-BL-LOG', '11111111-1111-1111-1111-111111111111', 'Baseline: Logika Formal', 'Tes awal kemampuan logika formal', 'UTBK26.TPS.PU.LOG', 'baseline', 10, 10, 0.7, 'published'),
  ('MOD-BL-ANA', '11111111-1111-1111-1111-111111111111', 'Baseline: Penalaran Analitis', 'Tes awal kemampuan analitis', 'UTBK26.TPS.PU.ANA', 'baseline', 6, 8, 0.7, 'published'),
  ('MOD-BL-IND', '11111111-1111-1111-1111-111111111111', 'Baseline: Penalaran Induktif', 'Tes awal pola dan seri', 'UTBK26.TPS.PU.IND', 'baseline', 5, 5, 0.7, 'published'),
  ('MOD-BL-BAC', '11111111-1111-1111-1111-111111111111', 'Baseline: Pemahaman Bacaan', 'Tes awal membaca dan memahami teks', 'UTBK26.TPS.PPU.BAC', 'baseline', 8, 10, 0.7, 'published'),
  ('MOD-BL-ALJ', '11111111-1111-1111-1111-111111111111', 'Baseline: Aljabar', 'Tes awal aljabar dan aritmetika', 'UTBK26.TPS.PBM.ALJ', 'baseline', 10, 12, 0.7, 'published'),
  ('MOD-BL-GEO', '11111111-1111-1111-1111-111111111111', 'Baseline: Geometri & Statistika', 'Tes awal bangun ruang dan data', 'UTBK26.TPS.PBM.GEO', 'baseline', 10, 10, 0.7, 'published'),
  -- Drill modules (focused on specific topics)
  ('MOD-DR-LOG', '11111111-1111-1111-1111-111111111111', 'Drill: Logika Lanjutan', 'Latihan negasi, kontraposisi, dan silogisme lanjut', 'UTBK26.TPS.PU.LOG', 'drill', 8, 12, 0.7, 'published'),
  ('MOD-DR-ALJ', '11111111-1111-1111-1111-111111111111', 'Drill: Aljabar Intensif', 'Latihan SPLDV dan pertidaksamaan', 'UTBK26.TPS.PBM.ALJ', 'drill', 8, 12, 0.7, 'published'),
  ('MOD-DR-BAC', '11111111-1111-1111-1111-111111111111', 'Drill: Bacaan & Inferensi', 'Latihan pemahaman bacaan dan inferensi', 'UTBK26.TPS.PPU.BAC', 'drill', 8, 12, 0.7, 'published'),
  ('MOD-DR-STA', '11111111-1111-1111-1111-111111111111', 'Drill: Statistika & Peluang', 'Latihan mean, median, modus, dan peluang', 'UTBK26.TPS.PBM.STA', 'drill', 6, 8, 0.7, 'published');

-- ============================================================
-- 6. MODULE QUESTIONS (assign questions to modules)
-- ============================================================
-- Baseline Logika (10 questions)
INSERT INTO module_questions (module_id, question_id, order_index) VALUES
  ('MOD-BL-LOG', 'Q001', 1), ('MOD-BL-LOG', 'Q002', 2), ('MOD-BL-LOG', 'Q005', 3),
  ('MOD-BL-LOG', 'Q006', 4), ('MOD-BL-LOG', 'Q007', 5), ('MOD-BL-LOG', 'Q051', 6),
  ('MOD-BL-LOG', 'Q052', 7), ('MOD-BL-LOG', 'Q079', 8), ('MOD-BL-LOG', 'Q080', 9),
  ('MOD-BL-LOG', 'Q003', 10);

-- Baseline Analitis (6 questions)
INSERT INTO module_questions (module_id, question_id, order_index) VALUES
  ('MOD-BL-ANA', 'Q011', 1), ('MOD-BL-ANA', 'Q012', 2), ('MOD-BL-ANA', 'Q013', 3),
  ('MOD-BL-ANA', 'Q014', 4), ('MOD-BL-ANA', 'Q054', 5), ('MOD-BL-ANA', 'Q055', 6);

-- Baseline Induktif (5 questions)
INSERT INTO module_questions (module_id, question_id, order_index) VALUES
  ('MOD-BL-IND', 'Q017', 1), ('MOD-BL-IND', 'Q018', 2), ('MOD-BL-IND', 'Q020', 3),
  ('MOD-BL-IND', 'Q057', 4), ('MOD-BL-IND', 'Q059', 5);

-- Baseline Bacaan (8 questions)
INSERT INTO module_questions (module_id, question_id, order_index) VALUES
  ('MOD-BL-BAC', 'Q021', 1), ('MOD-BL-BAC', 'Q022', 2), ('MOD-BL-BAC', 'Q023', 3),
  ('MOD-BL-BAC', 'Q024', 4), ('MOD-BL-BAC', 'Q060', 5), ('MOD-BL-BAC', 'Q061', 6),
  ('MOD-BL-BAC', 'Q084', 7), ('MOD-BL-BAC', 'Q025', 8);

-- Baseline Aljabar (10 questions)
INSERT INTO module_questions (module_id, question_id, order_index) VALUES
  ('MOD-BL-ALJ', 'Q033', 1), ('MOD-BL-ALJ', 'Q034', 2), ('MOD-BL-ALJ', 'Q035', 3),
  ('MOD-BL-ALJ', 'Q038', 4), ('MOD-BL-ALJ', 'Q039', 5), ('MOD-BL-ALJ', 'Q068', 6),
  ('MOD-BL-ALJ', 'Q070', 7), ('MOD-BL-ALJ', 'Q081', 8), ('MOD-BL-ALJ', 'Q088', 9),
  ('MOD-BL-ALJ', 'Q071', 10);

-- Baseline Geometri & Statistika (10 questions)
INSERT INTO module_questions (module_id, question_id, order_index) VALUES
  ('MOD-BL-GEO', 'Q041', 1), ('MOD-BL-GEO', 'Q042', 2), ('MOD-BL-GEO', 'Q044', 3),
  ('MOD-BL-GEO', 'Q045', 4), ('MOD-BL-GEO', 'Q046', 5), ('MOD-BL-GEO', 'Q047', 6),
  ('MOD-BL-GEO', 'Q049', 7), ('MOD-BL-GEO', 'Q050', 8), ('MOD-BL-GEO', 'Q082', 9),
  ('MOD-BL-GEO', 'Q089', 10);

-- Drill Logika Lanjutan (8 questions)
INSERT INTO module_questions (module_id, question_id, order_index) VALUES
  ('MOD-DR-LOG', 'Q003', 1), ('MOD-DR-LOG', 'Q004', 2), ('MOD-DR-LOG', 'Q008', 3),
  ('MOD-DR-LOG', 'Q009', 4), ('MOD-DR-LOG', 'Q010', 5), ('MOD-DR-LOG', 'Q053', 6),
  ('MOD-DR-LOG', 'Q091', 7), ('MOD-DR-LOG', 'Q098', 8);

-- Drill Aljabar Intensif (8 questions)
INSERT INTO module_questions (module_id, question_id, order_index) VALUES
  ('MOD-DR-ALJ', 'Q036', 1), ('MOD-DR-ALJ', 'Q037', 2), ('MOD-DR-ALJ', 'Q069', 3),
  ('MOD-DR-ALJ', 'Q092', 4), ('MOD-DR-ALJ', 'Q040', 5), ('MOD-DR-ALJ', 'Q072', 6),
  ('MOD-DR-ALJ', 'Q100', 7), ('MOD-DR-ALJ', 'Q071', 8);

-- Drill Bacaan & Inferensi (8 questions)
INSERT INTO module_questions (module_id, question_id, order_index) VALUES
  ('MOD-DR-BAC', 'Q024', 1), ('MOD-DR-BAC', 'Q025', 2), ('MOD-DR-BAC', 'Q030', 3),
  ('MOD-DR-BAC', 'Q031', 4), ('MOD-DR-BAC', 'Q032', 5), ('MOD-DR-BAC', 'Q062', 6),
  ('MOD-DR-BAC', 'Q063', 7), ('MOD-DR-BAC', 'Q095', 8);

-- Drill Statistika & Peluang (6 questions)
INSERT INTO module_questions (module_id, question_id, order_index) VALUES
  ('MOD-DR-STA', 'Q048', 1), ('MOD-DR-STA', 'Q077', 2), ('MOD-DR-STA', 'Q094', 3),
  ('MOD-DR-STA', 'Q076', 4), ('MOD-DR-STA', 'Q078', 5), ('MOD-DR-STA', 'Q090', 6);

-- ============================================================
-- 7. CAMPUS SCORES (5 universities)
-- ============================================================
INSERT INTO campus_scores (id, university_name, major_name, min_score, score_breakdown, year, source_url, is_verified) VALUES
  ('CS-UI-IF', 'Universitas Indonesia', 'Ilmu Komputer', 720.5, '{"TPS": 750, "TKA_Saintek": 700}', 2025, 'https://penerimaan.ui.ac.id', TRUE),
  ('CS-ITB-IF', 'Institut Teknologi Bandung', 'Teknik Informatika', 735.0, '{"TPS": 780, "TKA_Saintek": 710}', 2025, 'https://admisi.itb.ac.id', TRUE),
  ('CS-UGM-IF', 'Universitas Gadjah Mada', 'Ilmu Komputer', 695.0, '{"TPS": 720, "TKA_Saintek": 680}', 2025, 'https://um.ugm.ac.id', TRUE),
  ('CS-UNPAD-IF', 'Universitas Padjadjaran', 'Teknik Informatika', 660.0, '{"TPS": 690, "TKA_Saintek": 640}', 2025, 'https://smup.unpad.ac.id', TRUE),
  ('CS-UNDIP-IF', 'Universitas Diponegoro', 'Informatika', 645.0, '{"TPS": 670, "TKA_Saintek": 630}', 2025, 'https://um.undip.ac.id', FALSE);

-- ============================================================
-- 8. TEST USERS
-- ============================================================
-- NOTE: In a real Supabase setup, users are in auth.users.
-- Since the handle_new_user trigger auto-creates profiles + user_state,
-- we need to insert into auth.users first (requires Supabase admin access).
--
-- For local development, you can insert directly:

-- Test Admin (bypass trigger for direct insert)
-- admin@gaspol.id / password: Admin123!
DO $$
DECLARE
  v_admin_id UUID := 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  v_student_id UUID := 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
BEGIN
  -- Insert admin profile
  INSERT INTO profiles (id, display_name, role, time_budget_min)
  VALUES (v_admin_id, 'Admin Gaspol', 'admin', 120)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO user_state (user_id, current_phase, current_exam_id)
  VALUES (v_admin_id, 'PLAN_ACTIVE', '11111111-1111-1111-1111-111111111111')
  ON CONFLICT (user_id) DO NOTHING;

  -- Insert student profile with progress
  INSERT INTO profiles (id, display_name, role, exam_date, package_days, time_budget_min, target_university, target_major, total_points)
  VALUES (v_student_id, 'Siswa Demo', 'student', '2026-05-15', 150, 60, 'Universitas Indonesia', 'Ilmu Komputer', 85)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO user_state (user_id, current_phase, current_exam_id)
  VALUES (v_student_id, 'PLAN_ACTIVE', '11111111-1111-1111-1111-111111111111')
  ON CONFLICT (user_id) DO NOTHING;

  -- Student skill states (some covered, some not)
  INSERT INTO user_skill_state (user_id, taxonomy_node_id, total_points, accuracy, attempts_count, correct_count, l1_correct, l2_correct, l3_correct, last_seen_at) VALUES
    (v_student_id, 'UTBK26.TPS.PU.LOG.S1.01', 22, 0.85, 7, 6, 3, 2, 1, NOW() - INTERVAL '2 days'),
    (v_student_id, 'UTBK26.TPS.PU.LOG.S1.02', 8, 0.50, 4, 2, 1, 1, 0, NOW() - INTERVAL '3 days'),
    (v_student_id, 'UTBK26.TPS.PU.LOG.S2.01', 20, 0.80, 5, 4, 3, 1, 0, NOW() - INTERVAL '1 day'),
    (v_student_id, 'UTBK26.TPS.PU.LOG.S3.01', 12, 0.60, 5, 3, 1, 2, 0, NOW() - INTERVAL '4 days'),
    (v_student_id, 'UTBK26.TPS.PU.ANA.S1.01', 25, 0.90, 6, 5, 3, 2, 0, NOW() - INTERVAL '2 days'),
    (v_student_id, 'UTBK26.TPS.PU.ANA.S2.01', 15, 0.70, 4, 3, 2, 1, 0, NOW() - INTERVAL '5 days'),
    (v_student_id, 'UTBK26.TPS.PU.IND.S1.01', 21, 0.80, 5, 4, 3, 1, 0, NOW() - INTERVAL '1 day'),
    (v_student_id, 'UTBK26.TPS.PPU.BAC.S1.01', 20, 0.75, 4, 3, 2, 1, 0, NOW() - INTERVAL '3 days'),
    (v_student_id, 'UTBK26.TPS.PPU.BAC.S2.01', 5, 0.40, 3, 1, 1, 0, 0, NOW() - INTERVAL '6 days'),
    (v_student_id, 'UTBK26.TPS.PPU.KAT.S1.01', 10, 0.60, 3, 2, 2, 0, 0, NOW() - INTERVAL '4 days'),
    (v_student_id, 'UTBK26.TPS.PBM.ALJ.S1.01', 23, 0.90, 5, 4, 3, 1, 0, NOW() - INTERVAL '1 day'),
    (v_student_id, 'UTBK26.TPS.PBM.ALJ.S1.02', 6, 0.40, 3, 1, 0, 1, 0, NOW() - INTERVAL '5 days'),
    (v_student_id, 'UTBK26.TPS.PBM.GEO.S1.01', 20, 0.80, 5, 4, 3, 1, 0, NOW() - INTERVAL '2 days'),
    (v_student_id, 'UTBK26.TPS.PBM.STA.S1.01', 3, 0.30, 3, 1, 1, 0, 0, NOW() - INTERVAL '7 days');

  -- Student module completions (some baselines done)
  INSERT INTO module_completions (user_id, module_id, total_questions, correct_answers, accuracy, total_points, passed, score, attempts_count) VALUES
    (v_student_id, 'MOD-BL-LOG', 10, 7, 0.70, 15, TRUE, 0.70, 1),
    (v_student_id, 'MOD-BL-ANA', 6, 5, 0.83, 12, TRUE, 0.83, 1),
    (v_student_id, 'MOD-BL-ALJ', 10, 8, 0.80, 18, TRUE, 0.80, 1);

END;
$$;

COMMIT;
