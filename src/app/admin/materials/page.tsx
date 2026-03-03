import { createClient } from "@/lib/supabase/server"
import { NeuCard } from "@/components/shared/NeuCard"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Plus,
  FileText,
  Lightbulb,
  AlertTriangle,
  ListChecks,
} from "lucide-react"
import type { MaterialCard } from "@/types/database"

export const dynamic = "force-dynamic"

export default async function AdminMaterialsPage() {
  const supabase = await createClient()
  const { data: materials, count } = await supabase
    .from("material_cards")
    .select("*, taxonomy_nodes!micro_skill_id(name)", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(50)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-primary">Kelola Materi</h1>
          <p className="text-ink-secondary text-sm mt-1">
            {count ?? 0} kartu materi
          </p>
        </div>
        <Button className="bg-gaspol-primary text-white border-2 border-ink-primary shadow-card hover:shadow-elevated">
          <Plus className="h-4 w-4 mr-2" />
          Tambah Materi
        </Button>
      </div>

      {/* Content Quality Stats */}
      {materials && materials.length > 0 && (
        <div className="flex gap-3">
          <NeuCard
            variant="yellow"
            size="sm"
            className="flex items-center gap-2"
          >
            <Lightbulb className="h-4 w-4 text-ink-primary" />
            <span className="text-xs text-ink-secondary">
              {materials.filter((m: any) => m.core_idea).length} dengan ide
              utama
            </span>
          </NeuCard>
          <NeuCard variant="mint" size="sm" className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-ink-primary" />
            <span className="text-xs text-ink-secondary">
              {
                materials.filter(
                  (m: any) => m.examples && m.examples.length > 0,
                ).length
              }{" "}
              dengan contoh
            </span>
          </NeuCard>
          <NeuCard
            variant="cream"
            size="sm"
            className="flex items-center gap-2"
          >
            <AlertTriangle className="h-4 w-4 text-ink-primary" />
            <span className="text-xs text-ink-secondary">
              {
                materials.filter(
                  (m: any) => m.common_mistakes && m.common_mistakes.length > 0,
                ).length
              }{" "}
              dengan kesalahan umum
            </span>
          </NeuCard>
        </div>
      )}

      {/* Materials List */}
      <div className="space-y-3">
        {materials && materials.length > 0 ? (
          materials.map((mat: any) => {
            const skillName =
              mat.taxonomy_nodes?.name ?? mat.micro_skill_id?.slice(0, 8)
            const factsCount = mat.facts?.length ?? 0
            const mistakesCount = mat.common_mistakes?.length ?? 0
            const examplesCount = mat.examples?.length ?? 0

            return (
              <NeuCard key={mat.id} variant="default" size="md">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-ink-primary">
                        🎯 {skillName}
                      </span>
                    </div>
                    {mat.core_idea && (
                      <p className="text-sm text-ink-secondary line-clamp-2 mt-1">
                        💡 {mat.core_idea}
                      </p>
                    )}
                    <div className="flex items-center gap-3 mt-2 text-xs text-ink-tertiary">
                      <span>📋 {factsCount} fakta</span>
                      <span>⚠️ {mistakesCount} kesalahan</span>
                      <span>📝 {examplesCount} contoh</span>
                    </div>
                  </div>
                  <Badge
                    className={
                      mat.status === "published"
                        ? "bg-surface-mint text-ink-primary border border-ink-primary text-[10px]"
                        : "bg-surface-cream text-ink-secondary border border-ink-primary text-[10px]"
                    }
                  >
                    {mat.status}
                  </Badge>
                </div>
              </NeuCard>
            )
          })
        ) : (
          <NeuCard variant="cream" size="lg" className="border-dashed">
            <div className="text-center py-4">
              <FileText className="h-10 w-10 text-ink-tertiary mx-auto mb-2" />
              <p className="text-ink-secondary font-medium">Belum ada materi</p>
              <p className="text-ink-tertiary text-sm mt-1">
                Klik &quot;Tambah Materi&quot; untuk mulai
              </p>
            </div>
          </NeuCard>
        )}
      </div>

      {(count ?? 0) > 50 && (
        <p className="text-center text-xs text-ink-tertiary">
          Menampilkan 50 dari {count} materi
        </p>
      )}
    </div>
  )
}
