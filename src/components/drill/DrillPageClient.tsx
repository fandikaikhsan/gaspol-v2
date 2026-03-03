"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { NeuCard } from "@/components/shared/NeuCard"
import { Chip } from "@/components/shared/Chip"
import { EmptyState } from "@/components/shared/EmptyState"
import { DifficultyBadge } from "@/components/shared/DifficultyBadge"
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  PlayCircle,
  BookOpen,
  Pin,
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import type { Module, PlanTask, ModuleCompletion } from "@/types/database"

type FilterType = "all" | "tugas" | "selesai"

interface DrillPageClientProps {
  modules: Module[]
  requiredModuleIds: string[]
  moduleCompletions: ModuleCompletion[]
  planTasks: PlanTask[]
}

export function DrillPageClient({
  modules,
  requiredModuleIds,
  moduleCompletions,
  planTasks,
}: DrillPageClientProps) {
  const [filter, setFilter] = useState<FilterType>("all")

  const getCompletion = (moduleId: string) =>
    moduleCompletions.find((c) => c.module_id === moduleId)

  const isRequired = (moduleId: string) => requiredModuleIds.includes(moduleId)

  const isCompleted = (moduleId: string) => !!getCompletion(moduleId)

  // Split into required (pinned) and other modules
  const { requiredMods, otherMods } = useMemo(() => {
    const required: Module[] = []
    const other: Module[] = []

    modules.forEach((mod) => {
      if (isRequired(mod.id)) {
        required.push(mod)
      } else {
        other.push(mod)
      }
    })

    return { requiredMods: required, otherMods: other }
  }, [modules, requiredModuleIds])

  const filteredOtherMods = useMemo(() => {
    if (filter === "tugas") return [] // Only show required
    if (filter === "selesai") return otherMods.filter((m) => isCompleted(m.id))
    return otherMods
  }, [otherMods, filter])

  const filteredRequiredMods = useMemo(() => {
    if (filter === "selesai")
      return requiredMods.filter((m) => isCompleted(m.id))
    return requiredMods
  }, [requiredMods, filter])

  const filters: { value: FilterType; label: string }[] = [
    { value: "all", label: "Semua" },
    { value: "tugas", label: "Tugas" },
    { value: "selesai", label: "Selesai" },
  ]

  const renderModuleCard = (mod: Module, pinned = false) => {
    const completion = getCompletion(mod.id)
    const isDone = !!completion
    const task = planTasks.find((t) => t.module_id === mod.id)
    const inProgress = task?.status === "in_progress"

    return (
      <Link key={mod.id} href={`/drill/${mod.id}`}>
        <NeuCard
          variant={isDone ? "mint" : pinned ? "yellow" : "interactive"}
          size="sm"
          className="mb-2"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                {pinned && !isDone && (
                  <span className="flex items-center gap-1 rounded-full bg-warning-surface px-2 py-0.5 text-[10px] font-semibold text-warning-text">
                    <Pin className="h-3 w-3" />
                    Wajib
                  </span>
                )}
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-medium",
                    mod.type === "baseline"
                      ? "bg-surface-yellow text-ink-primary"
                      : "bg-surface-sky text-ink-primary",
                  )}
                >
                  {mod.type === "baseline" ? "Baseline" : "Drill"}
                </span>
              </div>
              <p className="text-sm font-semibold text-ink-primary truncate">
                {mod.title}
              </p>
              <div className="mt-1 flex items-center gap-3 text-xs text-ink-tertiary">
                <span>{mod.question_count} soal</span>
                {mod.estimated_time_min && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />~{mod.estimated_time_min} menit
                  </span>
                )}
                {isDone && completion && (
                  <span className="font-medium text-success-text">
                    {Math.round((completion.score ?? 0) * 100)}%
                  </span>
                )}
              </div>

              {/* Progress for in-progress tasks */}
              {inProgress && !isDone && task && (
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border-default">
                  <div
                    className="h-full rounded-full bg-gaspol-primary"
                    style={{ width: "30%" }}
                  />
                </div>
              )}
            </div>
            <div className="ml-3 flex-shrink-0">
              {isDone ? (
                <CheckCircle2 className="h-5 w-5 text-success-text" />
              ) : inProgress ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-lg border-2 border-ink-primary text-xs font-semibold"
                >
                  Lanjut →
                </Button>
              ) : (
                <ChevronRight className="h-5 w-5 text-ink-tertiary" />
              )}
            </div>
          </div>
        </NeuCard>
      </Link>
    )
  }

  const hasAny = filteredRequiredMods.length > 0 || filteredOtherMods.length > 0

  return (
    <div className="min-h-screen bg-surface-primary pb-24">
      <div className="mx-auto px-4 pt-4 space-y-4">
        {/* Filter chips */}
        <div className="flex gap-2">
          {filters.map((f) => (
            <Chip
              key={f.value}
              label={f.label}
              active={filter === f.value}
              onClick={() => setFilter(f.value)}
            />
          ))}
        </div>

        {!hasAny && (
          <EmptyState
            icon={BookOpen}
            title="Belum ada modul"
            description={
              filter === "tugas"
                ? "Buat rencana belajar dulu dari halaman Plan"
                : filter === "selesai"
                  ? "Belum ada modul yang diselesaikan"
                  : "Modul akan muncul setelah setup selesai"
            }
          />
        )}

        {/* Required modules (pinned) */}
        {filteredRequiredMods.length > 0 && (
          <section>
            <h2 className="mb-2 text-sm font-bold text-ink-primary flex items-center gap-1.5">
              📌 TUGAS WAJIB
            </h2>
            {filteredRequiredMods.map((mod) => renderModuleCard(mod, true))}
          </section>
        )}

        {/* Other modules */}
        {filteredOtherMods.length > 0 && (
          <section>
            <h2 className="mb-2 text-sm font-bold text-ink-primary flex items-center gap-1.5">
              📚 MODUL LAINNYA
            </h2>
            {filteredOtherMods.map((mod) => renderModuleCard(mod, false))}
          </section>
        )}
      </div>
    </div>
  )
}
