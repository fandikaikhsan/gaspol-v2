"use client"

import { useState } from "react"
import { NeuCard } from "@/components/shared/NeuCard"
import { EmptyState } from "@/components/shared/EmptyState"
import {
  BookOpen,
  Lightbulb,
  AlertTriangle,
  ClipboardList,
  FileText,
  ChevronDown,
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import type {
  MaterialCard,
  UserSkillState,
  TaxonomyNode,
} from "@/types/database"

interface MaterialCardViewProps {
  materialCard: MaterialCard | null
  skillState: UserSkillState | null
  taxonomyNode: TaxonomyNode | null
}

const COVERAGE_THRESHOLD = 20

export function MaterialCardView({
  materialCard,
  skillState,
  taxonomyNode,
}: MaterialCardViewProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(["core_idea", "facts", "common_mistakes", "examples"]),
  )

  const points = skillState?.total_points ?? 0
  const isCovered = points >= COVERAGE_THRESHOLD
  const remaining = Math.max(0, COVERAGE_THRESHOLD - points)

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev)
      if (next.has(section)) next.delete(section)
      else next.add(section)
      return next
    })
  }

  if (!materialCard) {
    return (
      <div className="min-h-screen bg-surface-primary pb-24">
        <div className="mx-auto px-4 pt-4 space-y-4">
          <Link
            href="/review"
            className="inline-flex items-center gap-1 text-sm text-ink-secondary hover:text-ink-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </Link>
          <h1 className="text-lg font-bold text-ink-primary">
            {taxonomyNode?.name ?? "Materi"}
          </h1>
          <EmptyState
            icon={BookOpen}
            title="Materi belum tersedia"
            description="Materi untuk skill ini akan segera ditambahkan"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface-primary pb-24">
      <div className="mx-auto px-4 pt-4 space-y-4">
        {/* Back link */}
        <Link
          href="/review"
          className="inline-flex items-center gap-1 text-sm text-ink-secondary hover:text-ink-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>

        {/* Header */}
        <div>
          <h1 className="text-lg font-bold text-ink-primary">
            {taxonomyNode?.name ?? "Materi"}
          </h1>
          {/* Progress bar */}
          <div className="mt-2 flex items-center gap-3">
            <div className="flex-1 h-2 bg-border-default rounded-full overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  isCovered ? "bg-success-text" : "bg-info-text",
                )}
                style={{
                  width: `${Math.min(100, (points / COVERAGE_THRESHOLD) * 100)}%`,
                }}
              />
            </div>
            <span className="text-xs font-medium text-ink-tertiary shrink-0">
              {points}/{COVERAGE_THRESHOLD} pts
            </span>
            {isCovered && (
              <CheckCircle2 className="h-4 w-4 text-success-text shrink-0" />
            )}
          </div>
          {!isCovered && (
            <p className="text-xs text-ink-tertiary mt-1">
              Butuh {remaining} poin lagi untuk tercakup
            </p>
          )}
        </div>

        {/* 💡 IDE UTAMA */}
        {materialCard.core_idea && (
          <SectionCard
            icon={<Lightbulb className="h-5 w-5 text-amber-600" />}
            title="IDE UTAMA"
            emoji="💡"
            expanded={expandedSections.has("core_idea")}
            onToggle={() => toggleSection("core_idea")}
            variant="yellow"
          >
            <p className="text-sm text-ink-primary leading-relaxed whitespace-pre-wrap">
              {materialCard.core_idea}
            </p>
          </SectionCard>
        )}

        {/* 📋 FAKTA PENTING */}
        {materialCard.facts && materialCard.facts.length > 0 && (
          <SectionCard
            icon={<ClipboardList className="h-5 w-5 text-blue-600" />}
            title="FAKTA PENTING"
            emoji="📋"
            expanded={expandedSections.has("facts")}
            onToggle={() => toggleSection("facts")}
            variant="sky"
          >
            <ul className="space-y-2">
              {materialCard.facts.map((fact, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-ink-primary"
                >
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-info-text shrink-0" />
                  <span className="whitespace-pre-wrap">{fact}</span>
                </li>
              ))}
            </ul>
          </SectionCard>
        )}

        {/* ⚠️ KESALAHAN UMUM */}
        {materialCard.common_mistakes &&
          materialCard.common_mistakes.length > 0 && (
            <SectionCard
              icon={<AlertTriangle className="h-5 w-5 text-orange-600" />}
              title="KESALAHAN UMUM"
              emoji="⚠️"
              expanded={expandedSections.has("common_mistakes")}
              onToggle={() => toggleSection("common_mistakes")}
              variant="cream"
            >
              <ul className="space-y-2">
                {materialCard.common_mistakes.map((mistake, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-ink-primary"
                  >
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-warning-text shrink-0" />
                    <span className="whitespace-pre-wrap">{mistake}</span>
                  </li>
                ))}
              </ul>
            </SectionCard>
          )}

        {/* 📝 CONTOH SOAL */}
        {materialCard.examples && materialCard.examples.length > 0 && (
          <SectionCard
            icon={<FileText className="h-5 w-5 text-green-600" />}
            title="CONTOH SOAL"
            emoji="📝"
            expanded={expandedSections.has("examples")}
            onToggle={() => toggleSection("examples")}
            variant="mint"
          >
            <div className="space-y-4">
              {materialCard.examples.map((ex, i) => (
                <div key={i} className="space-y-2">
                  {materialCard.examples!.length > 1 && (
                    <p className="text-xs font-bold text-ink-tertiary uppercase">
                      Contoh {i + 1}
                    </p>
                  )}
                  <div className="rounded-xl bg-white/60 p-3 border border-border-default">
                    <p className="text-sm font-medium text-ink-primary whitespace-pre-wrap">
                      {ex.problem}
                    </p>
                  </div>
                  <div className="rounded-xl bg-success-surface p-3 border border-border-default">
                    <p className="text-xs font-bold text-success-text mb-1">
                      Solusi
                    </p>
                    <p className="text-sm text-ink-primary whitespace-pre-wrap">
                      {ex.solution}
                    </p>
                  </div>
                  {ex.explanation && (
                    <div className="rounded-xl bg-info-surface p-3 border border-border-default">
                      <p className="text-xs font-bold text-info-text mb-1">
                        Penjelasan
                      </p>
                      <p className="text-sm text-ink-primary whitespace-pre-wrap">
                        {ex.explanation}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {/* Empty state if everything is null */}
        {!materialCard.core_idea &&
          (!materialCard.facts || materialCard.facts.length === 0) &&
          (!materialCard.common_mistakes ||
            materialCard.common_mistakes.length === 0) &&
          (!materialCard.examples || materialCard.examples.length === 0) && (
            <EmptyState
              icon={BookOpen}
              title="Materi belum tersedia"
              description="Materi untuk skill ini akan segera ditambahkan"
            />
          )}
      </div>
    </div>
  )
}

/* ── Collapsible section card ───────────────────────────── */

function SectionCard({
  icon,
  title,
  emoji,
  expanded,
  onToggle,
  variant,
  children,
}: {
  icon: React.ReactNode
  title: string
  emoji: string
  expanded: boolean
  onToggle: () => void
  variant: "yellow" | "sky" | "cream" | "mint"
  children: React.ReactNode
}) {
  return (
    <NeuCard variant={variant} size="md">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">{emoji}</span>
          <span className="text-sm font-bold text-ink-primary">{title}</span>
        </div>
        {expanded ? (
          <ChevronDown className="h-4 w-4 text-ink-tertiary" />
        ) : (
          <ChevronRight className="h-4 w-4 text-ink-tertiary" />
        )}
      </button>
      {expanded && (
        <div className="mt-3 pt-3 border-t border-border-default">
          {children}
        </div>
      )}
    </NeuCard>
  )
}
