import { createClient } from "@/lib/supabase/server"
import { NeuCard } from "@/components/shared/NeuCard"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Layers, ChevronRight } from "lucide-react"
import type { TaxonomyNode } from "@/types/database"

export const dynamic = "force-dynamic"

const levelConfig: Record<
  number,
  { label: string; variant: "sky" | "lavender" | "yellow" | "mint" | "cream" }
> = {
  1: { label: "Bidang", variant: "sky" },
  2: { label: "Topik", variant: "lavender" },
  3: { label: "Subtopik", variant: "yellow" },
  4: { label: "Skill", variant: "mint" },
  5: { label: "Micro-skill", variant: "cream" },
}

export default async function AdminTaxonomyPage() {
  const supabase = await createClient()
  const { data: nodes } = await supabase
    .from("taxonomy_nodes")
    .select("*")
    .order("level", { ascending: true })
    .order("name", { ascending: true })

  // Build tree structure
  const nodeMap = new Map<string, TaxonomyNode & { children: string[] }>()
  const rootNodes: string[] = []

  if (nodes) {
    for (const node of nodes as TaxonomyNode[]) {
      nodeMap.set(node.id, { ...node, children: [] })
    }
    for (const node of nodes as TaxonomyNode[]) {
      if (node.parent_id && nodeMap.has(node.parent_id)) {
        nodeMap.get(node.parent_id)!.children.push(node.id)
      } else if (!node.parent_id) {
        rootNodes.push(node.id)
      }
    }
  }

  // Count per level
  const levelCounts: Record<number, number> = {}
  if (nodes) {
    for (const node of nodes as TaxonomyNode[]) {
      levelCounts[node.level] = (levelCounts[node.level] ?? 0) + 1
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-primary">
            Kelola Taksonomi
          </h1>
          <p className="text-ink-secondary text-sm mt-1">
            {nodes?.length ?? 0} node dalam hierarki 5 level
          </p>
        </div>
        <Button className="bg-gaspol-primary text-white border-2 border-ink-primary shadow-card hover:shadow-elevated">
          <Plus className="h-4 w-4 mr-2" />
          Tambah Node
        </Button>
      </div>

      {/* Level Summary */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(levelConfig).map(([lvl, config]) => (
          <NeuCard
            key={lvl}
            variant={config.variant}
            size="sm"
            className="flex items-center gap-2"
          >
            <span className="text-sm font-bold text-ink-primary">
              {levelCounts[Number(lvl)] ?? 0}
            </span>
            <span className="text-xs text-ink-secondary">{config.label}</span>
          </NeuCard>
        ))}
      </div>

      {/* Tree View */}
      <div className="space-y-2">
        {nodes && nodes.length > 0 ? (
          (nodes as TaxonomyNode[]).map((node) => {
            const config = levelConfig[node.level] ?? levelConfig[1]
            const childCount = nodeMap.get(node.id)?.children.length ?? 0
            return (
              <NeuCard
                key={node.id}
                variant="default"
                size="sm"
                style={{
                  marginLeft: `${(node.level - 1) * 24}px`,
                }}
              >
                <div className="flex items-center gap-2">
                  {childCount > 0 && (
                    <ChevronRight className="h-4 w-4 text-ink-tertiary shrink-0" />
                  )}
                  <Badge
                    className={`text-[10px] px-1.5 py-0.5 font-medium border border-ink-primary bg-surface-${config.variant === "sky" ? "sky" : config.variant === "lavender" ? "lavender" : config.variant === "yellow" ? "yellow" : config.variant === "mint" ? "mint" : "cream"} text-ink-primary`}
                  >
                    L{node.level}
                  </Badge>
                  <span className="font-medium text-sm text-ink-primary flex-1">
                    {node.name}
                  </span>
                  {node.has_material_card && (
                    <span className="text-[10px] bg-surface-mint px-1.5 py-0.5 rounded-full border border-ink-primary text-ink-primary">
                      📖 Materi
                    </span>
                  )}
                  {childCount > 0 && (
                    <span className="text-[10px] text-ink-tertiary">
                      {childCount} anak
                    </span>
                  )}
                </div>
                {node.description && (
                  <p className="text-xs text-ink-tertiary mt-1 ml-6 line-clamp-1">
                    {node.description}
                  </p>
                )}
              </NeuCard>
            )
          })
        ) : (
          <NeuCard variant="cream" size="lg" className="border-dashed">
            <div className="text-center py-4">
              <Layers className="h-10 w-10 text-ink-tertiary mx-auto mb-2" />
              <p className="text-ink-secondary font-medium">
                Belum ada data taksonomi
              </p>
              <p className="text-ink-tertiary text-sm mt-1">
                Klik &quot;Tambah Node&quot; untuk mulai
              </p>
            </div>
          </NeuCard>
        )}
      </div>
    </div>
  )
}
