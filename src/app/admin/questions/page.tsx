import { createClient } from "@/lib/supabase/server"
import { NeuCard } from "@/components/shared/NeuCard"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, FileQuestion } from "lucide-react"
import type { Question } from "@/types/database"

export const dynamic = "force-dynamic"

const difficultyConfig: Record<
  string,
  { bg: string; label: string; points: number }
> = {
  L1: { bg: "bg-surface-mint", label: "L1 — Mudah", points: 1 },
  L2: { bg: "bg-surface-yellow", label: "L2 — Sedang", points: 2 },
  L3: { bg: "bg-surface-pink", label: "L3 — Sulit", points: 5 },
}

export default async function AdminQuestionsPage() {
  const supabase = await createClient()
  const { data: questions, count } = await supabase
    .from("questions")
    .select("*, taxonomy_nodes!micro_skill_id(name)", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(50)

  // Count by difficulty
  const { data: allQuestions } = await supabase
    .from("questions")
    .select("difficulty_level")

  const difficultyCounts: Record<string, number> = { L1: 0, L2: 0, L3: 0 }
  if (allQuestions) {
    for (const q of allQuestions) {
      const key = q.difficulty_level as string
      if (key in difficultyCounts) difficultyCounts[key]++
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-primary">Kelola Soal</h1>
          <p className="text-ink-secondary text-sm mt-1">
            Total: {count ?? 0} soal
          </p>
        </div>
        <Button className="bg-gaspol-primary text-white border-2 border-ink-primary shadow-card hover:shadow-elevated">
          <Plus className="h-4 w-4 mr-2" />
          Tambah Soal
        </Button>
      </div>

      {/* Difficulty Distribution */}
      <div className="flex gap-3">
        {Object.entries(difficultyConfig).map(([key, config]) => (
          <NeuCard
            key={key}
            variant="default"
            size="sm"
            className="flex items-center gap-2"
          >
            <span
              className={`w-3 h-3 rounded-full ${config.bg} border border-ink-primary`}
            />
            <span className="text-sm font-bold text-ink-primary">
              {difficultyCounts[key]}
            </span>
            <span className="text-xs text-ink-secondary">{config.label}</span>
          </NeuCard>
        ))}
      </div>

      {/* Questions List */}
      <div className="space-y-3">
        {questions && questions.length > 0 ? (
          questions.map((q: any) => {
            const dc =
              difficultyConfig[q.difficulty_level] ?? difficultyConfig.L1
            const skillName =
              q.taxonomy_nodes?.name ?? q.micro_skill_id?.slice(0, 8)
            return (
              <NeuCard key={q.id} variant="default" size="sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink-primary line-clamp-2 font-medium">
                      {q.question_text}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-ink-tertiary">
                      <span>🎯 {skillName}</span>
                      <span>📋 {q.format}</span>
                      <span>⏱ {q.expected_time_sec}s</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge
                      className={`${dc.bg} text-ink-primary border border-ink-primary text-[10px]`}
                    >
                      {q.difficulty_level} ({dc.points}pt)
                    </Badge>
                    <Badge
                      className={
                        q.status === "published"
                          ? "bg-surface-mint text-ink-primary border border-ink-primary text-[10px]"
                          : "bg-surface-cream text-ink-secondary border border-ink-primary text-[10px]"
                      }
                    >
                      {q.status}
                    </Badge>
                  </div>
                </div>
              </NeuCard>
            )
          })
        ) : (
          <NeuCard variant="cream" size="lg" className="border-dashed">
            <div className="text-center py-4">
              <FileQuestion className="h-10 w-10 text-ink-tertiary mx-auto mb-2" />
              <p className="text-ink-secondary font-medium">Belum ada soal</p>
              <p className="text-ink-tertiary text-sm mt-1">
                Klik &quot;Tambah Soal&quot; untuk mulai
              </p>
            </div>
          </NeuCard>
        )}
      </div>

      {(count ?? 0) > 50 && (
        <p className="text-center text-xs text-ink-tertiary">
          Menampilkan 50 dari {count} soal
        </p>
      )}
    </div>
  )
}
