"use client"

import { useState, useMemo } from "react"
import { NeuCard } from "@/components/shared/NeuCard"
import { EmptyState } from "@/components/shared/EmptyState"
import { Input } from "@/components/ui/input"
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Search,
  XCircle,
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import type { TaxonomyNode, UserSkillState } from "@/types/database"

interface ReviewPageClientProps {
  taxonomyNodes: TaxonomyNode[]
  userSkillStates: UserSkillState[]
  materialCardIds: string[]
}

const COVERAGE_THRESHOLD = 20

export function ReviewPageClient({
  taxonomyNodes,
  userSkillStates,
  materialCardIds,
}: ReviewPageClientProps) {
  const [search, setSearch] = useState("")
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set())

  // Lookups
  const skillStateMap = useMemo(() => {
    const map = new Map<string, UserSkillState>()
    for (const s of userSkillStates) {
      map.set(s.taxonomy_node_id, s)
    }
    return map
  }, [userSkillStates])

  const materialCardSet = useMemo(
    () => new Set(materialCardIds),
    [materialCardIds],
  )

  // Build hierarchy: topics (level 3) → subtopics (level 4) → microskills (level 5)
  const topics = useMemo(
    () => taxonomyNodes.filter((n) => n.level === 3),
    [taxonomyNodes],
  )
  const subtopics = useMemo(
    () => taxonomyNodes.filter((n) => n.level === 4),
    [taxonomyNodes],
  )
  const microskills = useMemo(
    () => taxonomyNodes.filter((n) => n.level === 5),
    [taxonomyNodes],
  )

  // Count covered skills per topic
  const topicStats = useMemo(() => {
    const stats = new Map<string, { total: number; covered: number }>()
    for (const topic of topics) {
      const childSubtopics = subtopics.filter((s) => s.parent_id === topic.id)
      const childSkills = microskills.filter((ms) =>
        childSubtopics.some((st) => st.id === ms.parent_id),
      )
      const covered = childSkills.filter((ms) => {
        const state = skillStateMap.get(ms.id)
        return state && state.total_points >= COVERAGE_THRESHOLD
      }).length
      stats.set(topic.id, { total: childSkills.length, covered })
    }
    return stats
  }, [topics, subtopics, microskills, skillStateMap])

  // Filter by search
  const filteredTopics = useMemo(() => {
    if (!search.trim()) return topics
    const q = search.toLowerCase()
    return topics.filter((topic) => {
      if (topic.name.toLowerCase().includes(q)) return true
      const childSubtopics = subtopics.filter((s) => s.parent_id === topic.id)
      const childSkills = microskills.filter((ms) =>
        childSubtopics.some((st) => st.id === ms.parent_id),
      )
      return childSkills.some((ms) => ms.name.toLowerCase().includes(q))
    })
  }, [topics, subtopics, microskills, search])

  const toggleTopic = (topicId: string) => {
    setExpandedTopics((prev) => {
      const next = new Set(prev)
      if (next.has(topicId)) {
        next.delete(topicId)
      } else {
        next.add(topicId)
      }
      return next
    })
  }

  return (
    <div className="min-h-screen bg-surface-primary pb-24">
      <div className="mx-auto px-4 pt-4 space-y-4">
        <p className="text-sm text-ink-secondary">
          Pilih topik untuk melihat materi
        </p>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-tertiary" />
          <Input
            placeholder="Cari skill atau topik..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 pl-9 rounded-xl border-2 border-border-default"
          />
        </div>

        {/* Topic list */}
        {topics.length === 0 && (
          <EmptyState
            icon={BookOpen}
            title="Belum ada materi"
            description="Admin sedang mempersiapkan konten. Cek kembali nanti."
          />
        )}

        {topics.length > 0 && filteredTopics.length === 0 && (
          <EmptyState
            icon={BookOpen}
            title="Tidak ditemukan"
            description="Coba ubah kata kunci pencarian"
          />
        )}

        {filteredTopics.map((topic) => {
          const stats = topicStats.get(topic.id) ?? { total: 0, covered: 0 }
          const isExpanded = expandedTopics.has(topic.id)
          const childSubtopics = subtopics.filter(
            (s) => s.parent_id === topic.id,
          )

          return (
            <div key={topic.id}>
              {/* Topic header */}
              <button
                onClick={() => toggleTopic(topic.id)}
                className="flex w-full items-center justify-between rounded-2xl border-2 border-border-default bg-white p-4 text-left transition-colors hover:bg-surface-cream"
              >
                <div className="flex items-center gap-2">
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4 text-ink-tertiary" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-ink-tertiary" />
                  )}
                  <span className="text-sm font-bold text-ink-primary">
                    {topic.name}
                  </span>
                </div>
                <span className="text-xs font-medium text-ink-tertiary">
                  {stats.covered}/{stats.total} skills
                </span>
              </button>

              {/* Expanded: show micro-skills */}
              {isExpanded && (
                <div className="mt-1 ml-3 border-l-2 border-border-default pl-3 space-y-1">
                  {childSubtopics.map((st) => {
                    const skills = microskills.filter(
                      (ms) => ms.parent_id === st.id,
                    )
                    if (skills.length === 0) return null

                    return skills.map((skill) => {
                      const state = skillStateMap.get(skill.id)
                      const points = state?.total_points ?? 0
                      const isCovered = points >= COVERAGE_THRESHOLD
                      const hasMaterial = materialCardSet.has(skill.id)

                      return (
                        <Link
                          key={skill.id}
                          href={`/review/${skill.id}`}
                          className="flex items-center justify-between rounded-xl bg-white px-3 py-2.5 hover:bg-surface-cream transition-colors"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {isCovered ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-success-text" />
                            ) : (
                              <XCircle className="h-4 w-4 shrink-0 text-error-text" />
                            )}
                            <span className="text-sm text-ink-primary truncate">
                              {skill.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={cn(
                                "text-xs font-medium",
                                isCovered
                                  ? "text-success-text"
                                  : "text-ink-tertiary",
                              )}
                            >
                              {points}/{COVERAGE_THRESHOLD} pts
                            </span>
                            {hasMaterial && !isCovered && (
                              <BookOpen className="h-4 w-4 text-info-text" />
                            )}
                          </div>
                        </Link>
                      )
                    })
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
