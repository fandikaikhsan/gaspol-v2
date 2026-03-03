import { createClient } from "@/lib/supabase/server"
import { NeuCard } from "@/components/shared/NeuCard"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Package, Clock, FileQuestion } from "lucide-react"
import type { Module } from "@/types/database"

export const dynamic = "force-dynamic"

const typeConfig: Record<
  string,
  { bg: string; emoji: string; variant: "sky" | "mint" | "yellow" }
> = {
  baseline: { bg: "bg-surface-sky", emoji: "📋", variant: "sky" },
  drill: { bg: "bg-surface-mint", emoji: "🎯", variant: "mint" },
  recycle: { bg: "bg-surface-yellow", emoji: "♻️", variant: "yellow" },
}

export default async function AdminModulesPage() {
  const supabase = await createClient()
  const { data: modules } = await supabase
    .from("modules")
    .select("*")
    .order("created_at", { ascending: false })

  // Count by type
  const typeCounts: Record<string, number> = {
    baseline: 0,
    drill: 0,
    recycle: 0,
  }
  if (modules) {
    for (const m of modules as Module[]) {
      if (m.type in typeCounts) typeCounts[m.type]++
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-primary">Kelola Modul</h1>
          <p className="text-ink-secondary text-sm mt-1">
            {modules?.length ?? 0} modul total
          </p>
        </div>
        <Button className="bg-gaspol-primary text-white border-2 border-ink-primary shadow-card hover:shadow-elevated">
          <Plus className="h-4 w-4 mr-2" />
          Tambah Modul
        </Button>
      </div>

      {/* Type Summary */}
      <div className="flex gap-3">
        {Object.entries(typeConfig).map(([key, config]) => (
          <NeuCard
            key={key}
            variant={config.variant}
            size="sm"
            className="flex items-center gap-2"
          >
            <span>{config.emoji}</span>
            <span className="text-sm font-bold text-ink-primary">
              {typeCounts[key]}
            </span>
            <span className="text-xs text-ink-secondary capitalize">{key}</span>
          </NeuCard>
        ))}
      </div>

      {/* Modules List */}
      <div className="space-y-3">
        {modules && modules.length > 0 ? (
          (modules as Module[]).map((mod) => {
            const tc = typeConfig[mod.type] ?? typeConfig.drill
            return (
              <NeuCard key={mod.id} variant="default" size="md">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl ${tc.bg} flex items-center justify-center border-2 border-ink-primary shrink-0`}
                    >
                      <span className="text-lg">{tc.emoji}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-ink-primary text-sm">
                        {mod.title}
                      </h3>
                      {mod.description && (
                        <p className="text-ink-tertiary text-xs mt-0.5 line-clamp-1">
                          {mod.description}
                        </p>
                      )}
                      <div className="flex items-center gap-3 mt-2 text-xs text-ink-tertiary">
                        <span className="flex items-center gap-1">
                          <FileQuestion className="h-3 w-3" />
                          {mod.question_count ?? 0} soal
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {mod.estimated_time_min ?? "?"} menit
                        </span>
                        <span>
                          Lulus: {Math.round(mod.pass_threshold * 100)}%
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge
                      className={`${tc.bg} text-ink-primary border border-ink-primary text-[10px] capitalize`}
                    >
                      {mod.type}
                    </Badge>
                    <Badge
                      className={
                        mod.status === "published"
                          ? "bg-surface-mint text-ink-primary border border-ink-primary text-[10px]"
                          : "bg-surface-cream text-ink-secondary border border-ink-primary text-[10px]"
                      }
                    >
                      {mod.status}
                    </Badge>
                  </div>
                </div>
              </NeuCard>
            )
          })
        ) : (
          <NeuCard variant="cream" size="lg" className="border-dashed">
            <div className="text-center py-4">
              <Package className="h-10 w-10 text-ink-tertiary mx-auto mb-2" />
              <p className="text-ink-secondary font-medium">Belum ada modul</p>
              <p className="text-ink-tertiary text-sm mt-1">
                Klik &quot;Tambah Modul&quot; untuk mulai
              </p>
            </div>
          </NeuCard>
        )}
      </div>
    </div>
  )
}
