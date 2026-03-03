"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { NeuCard } from "@/components/shared/NeuCard"
import { ReadinessRing } from "@/components/shared/ReadinessRing"
import { Countdown } from "@/components/shared/Countdown"
import { TimelineProgress } from "@/components/shared/TimelineProgress"
import {
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Loader2,
  Lock,
  PlayCircle,
  RefreshCw,
  Sparkles,
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import type {
  Profile,
  UserState,
  Module,
  PlanCycle,
  PlanTask,
  AnalyticsSnapshot,
  ModuleCompletion,
  RecycleCheckpoint,
} from "@/types/database"

interface PlanPageClientProps {
  profile: Profile | null
  userState: UserState | null
  baselineModules: Module[]
  currentCycle:
    | (PlanCycle & { plan_tasks?: (PlanTask & { module?: Module })[] })
    | null
  latestSnapshot: AnalyticsSnapshot | null
  moduleCompletions: ModuleCompletion[]
  recycleCheckpoint: RecycleCheckpoint | null
}

export function PlanPageClient({
  profile,
  userState,
  baselineModules,
  currentCycle,
  latestSnapshot,
  moduleCompletions,
  recycleCheckpoint,
}: PlanPageClientProps) {
  const router = useRouter()
  const [isGenerating, setIsGenerating] = useState(false)
  const phase = userState?.current_phase ?? "ONBOARDING"

  // Derived data
  const daysRemaining = useMemo(() => {
    if (!profile?.exam_date) return null
    const now = new Date()
    const exam = new Date(profile.exam_date)
    return Math.max(
      0,
      Math.ceil((exam.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
    )
  }, [profile?.exam_date])

  const daysSinceStart = useMemo(() => {
    if (!profile?.package_days || daysRemaining === null) return 1
    return Math.max(1, profile.package_days - daysRemaining)
  }, [profile?.package_days, daysRemaining])

  const baselineCompleted = useMemo(() => {
    return baselineModules.filter((mod) =>
      moduleCompletions.some((c) => c.module_id === mod.id),
    ).length
  }, [baselineModules, moduleCompletions])

  const allBaselineDone =
    baselineCompleted === baselineModules.length && baselineModules.length > 0

  const tasksCompleted = useMemo(() => {
    if (!currentCycle?.plan_tasks) return 0
    return currentCycle.plan_tasks.filter(
      (t) => t.status === "passed" || t.status === "failed",
    ).length
  }, [currentCycle])

  const allTasksDone = currentCycle?.plan_tasks
    ? tasksCompleted === currentCycle.plan_tasks.length &&
      currentCycle.plan_tasks.length > 0
    : false

  // Handler for Generate Plan / Start Recycle (POST, not GET)
  const handleGeneratePlan = async (recycle = false) => {
    setIsGenerating(true)
    try {
      const res = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recycle }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error ?? "Gagal membuat rencana")
        return
      }
      toast.success(
        recycle ? "Evaluasi ulang dimulai!" : "Rencana belajar dibuat!",
      )
      router.refresh()
    } catch {
      toast.error("Terjadi kesalahan jaringan")
    } finally {
      setIsGenerating(false)
    }
  }

  const readiness = latestSnapshot?.readiness ?? 0

  // Timeline steps for visual
  const timelineSteps = useMemo(() => {
    const steps = [
      {
        label: "Baseline",
        status: allBaselineDone
          ? ("completed" as const)
          : phase === "BASELINE_ASSESSMENT_IN_PROGRESS"
            ? ("active" as const)
            : ("upcoming" as const),
      },
      {
        label: "Plan",
        status:
          phase === "PLAN_ACTIVE" || phase === "RECYCLE_IN_PROGRESS"
            ? allTasksDone
              ? ("completed" as const)
              : ("active" as const)
            : allBaselineDone
              ? ("upcoming" as const)
              : ("upcoming" as const),
      },
      {
        label: "Recycle",
        status:
          phase === "RECYCLE_IN_PROGRESS"
            ? ("active" as const)
            : allTasksDone
              ? ("upcoming" as const)
              : ("upcoming" as const),
      },
    ]
    return steps
  }, [phase, allBaselineDone, allTasksDone])

  return (
    <div className="min-h-screen bg-surface-primary pb-24">
      {/* Header */}
      <div className="bg-surface-primary px-4 pt-4 pb-2">
        <div className="mx-auto">
          <h1 className="text-lg font-bold text-ink-primary">
            Hai, {profile?.display_name ?? "Pejuang UTBK"} 👋
          </h1>
        </div>
      </div>

      <div className="mx-auto space-y-4 px-4 pt-2">
        {/* Day counter + Countdown */}
        <NeuCard variant="default" size="sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ink-secondary">
                Hari ke-{daysSinceStart}
                {profile?.package_days ? ` dari ${profile.package_days}` : ""}
              </p>
            </div>
            {profile?.exam_date && (
              <Countdown targetDate={new Date(profile.exam_date)} />
            )}
          </div>
          {/* Progress line */}
          {profile?.package_days && profile.package_days > 0 && (
            <div className="mt-3">
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-border-default">
                <div
                  className="absolute left-0 top-0 h-full rounded-full bg-gaspol-primary transition-all"
                  style={{
                    width: `${Math.min(100, (daysSinceStart / profile.package_days) * 100)}%`,
                  }}
                />
              </div>
              <div className="mt-1 flex justify-between text-[10px] text-ink-tertiary">
                <span>Mulai</span>
                <span>Ujian</span>
              </div>
            </div>
          )}
        </NeuCard>

        {/* Timeline steps */}
        <TimelineProgress steps={timelineSteps} />

        {/* Readiness Ring (show after baseline) */}
        {allBaselineDone && latestSnapshot && (
          <NeuCard variant="default">
            <div className="flex items-center gap-4">
              <ReadinessRing percentage={Math.round(readiness)} size={100} />
              <div className="flex-1">
                {profile?.target_university && (
                  <p className="text-xs text-ink-tertiary">Target</p>
                )}
                {profile?.target_university && (
                  <p className="text-sm font-semibold text-ink-primary">
                    {profile.target_university}
                    {profile.target_major ? ` - ${profile.target_major}` : ""}
                  </p>
                )}
                {latestSnapshot.target_campus_score && (
                  <p className="mt-1 text-xs text-ink-secondary">
                    Skor dibutuhkan:{" "}
                    {Math.round(latestSnapshot.target_campus_score)}%
                  </p>
                )}
                <Link
                  href="/analytics"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-gaspol-primary"
                >
                  Lihat Detail <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </NeuCard>
        )}

        {/* === BASELINE SECTION === */}
        {(phase === "BASELINE_ASSESSMENT_IN_PROGRESS" || !allBaselineDone) && (
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-ink-primary">
                📋 Baseline
              </h2>
              {baselineModules.length > 0 && (
                <span className="text-xs font-medium text-ink-tertiary">
                  {baselineCompleted}/{baselineModules.length}
                </span>
              )}
            </div>
            {baselineModules.length === 0 ? (
              <NeuCard variant="cream" size="md">
                <div className="text-center space-y-2 py-4">
                  <Clock className="mx-auto h-8 w-8 text-ink-tertiary" />
                  <p className="text-sm font-medium text-ink-primary">
                    Konten sedang disiapkan
                  </p>
                  <p className="text-xs text-ink-tertiary">
                    Admin sedang mempersiapkan modul baseline. Cek kembali
                    nanti.
                  </p>
                </div>
              </NeuCard>
            ) : (
              <div className="space-y-2">
                {baselineModules.map((mod) => {
                  const completion = moduleCompletions.find(
                    (c) => c.module_id === mod.id,
                  )
                  const isDone = !!completion
                  return (
                    <Link key={mod.id} href={`/drill/${mod.id}`}>
                      <NeuCard
                        variant={isDone ? "mint" : "interactive"}
                        size="sm"
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          {isDone ? (
                            <CheckCircle2 className="h-5 w-5 shrink-0 text-success-text" />
                          ) : (
                            <PlayCircle className="h-5 w-5 shrink-0 text-ink-tertiary" />
                          )}
                          <div>
                            <p className="text-sm font-semibold text-ink-primary">
                              {mod.title}
                            </p>
                            <p className="text-xs text-ink-tertiary">
                              {mod.question_count} soal
                              {mod.estimated_time_min
                                ? ` • ~${mod.estimated_time_min} menit`
                                : ""}
                            </p>
                          </div>
                        </div>
                        {isDone ? (
                          <span className="text-xs font-medium text-success-text">
                            {Math.round((completion!.score ?? 0) * 100)}%
                          </span>
                        ) : (
                          <ChevronRight className="h-5 w-5 text-ink-tertiary" />
                        )}
                      </NeuCard>
                    </Link>
                  )
                })}
              </div>
            )}
          </section>
        )}

        {/* Generate Plan button (unlocked after all baseline) */}
        {allBaselineDone && phase === "BASELINE_ASSESSMENT_IN_PROGRESS" && (
          <NeuCard variant="yellow">
            <div className="text-center space-y-3">
              <Sparkles className="mx-auto h-8 w-8 text-gaspol-primary" />
              <div>
                <p className="text-base font-bold text-ink-primary">
                  Baseline selesai! 🎉
                </p>
                <p className="mt-1 text-sm text-ink-secondary">
                  Saatnya buat rencana belajar personal untukmu
                </p>
              </div>
              <Button
                onClick={() => handleGeneratePlan(false)}
                disabled={isGenerating}
                className="w-full h-12 rounded-xl bg-gaspol-primary text-[15px] font-semibold text-ink-inverse hover:bg-gaspol-primary-hover"
              >
                {isGenerating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                {isGenerating ? "Membuat rencana..." : "Buat Rencana Belajar"}
              </Button>
            </div>
          </NeuCard>
        )}

        {/* Locked Generate Plan (baseline incomplete) */}
        {!allBaselineDone && baselineModules.length > 0 && (
          <NeuCard variant="flat" size="sm">
            <div className="flex items-center gap-3 text-ink-tertiary">
              <Lock className="h-5 w-5 shrink-0" />
              <p className="text-sm">
                Selesaikan semua baseline dulu untuk membuka rencana belajarmu
              </p>
            </div>
          </NeuCard>
        )}

        {/* === CYCLE TASKS SECTION === */}
        {phase === "PLAN_ACTIVE" && currentCycle?.plan_tasks && (
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-ink-primary">
                📋 Tugas Siklus {currentCycle.cycle_index ?? 1}
              </h2>
              <span className="text-xs font-medium text-ink-tertiary">
                {tasksCompleted}/{currentCycle.plan_tasks.length}
              </span>
            </div>

            {/* Task progress bar */}
            <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-border-default">
              <div
                className="h-full rounded-full bg-gaspol-primary transition-all"
                style={{
                  width:
                    currentCycle.plan_tasks.length > 0
                      ? `${(tasksCompleted / currentCycle.plan_tasks.length) * 100}%`
                      : "0%",
                }}
              />
            </div>

            <div className="space-y-2">
              {currentCycle.plan_tasks.map((task) => {
                const isPassed = task.status === "passed"
                const isFailed = task.status === "failed"
                const isInProgress = task.status === "in_progress"
                const moduleTitle = task.module?.title ?? "Modul"

                return (
                  <NeuCard
                    key={task.id}
                    variant={isPassed ? "mint" : isFailed ? "pink" : "default"}
                    size="sm"
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      {isPassed ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-success-text" />
                      ) : isInProgress ? (
                        <Loader2 className="h-5 w-5 shrink-0 animate-spin text-gaspol-primary" />
                      ) : isFailed ? (
                        <RefreshCw className="h-5 w-5 shrink-0 text-warning-text" />
                      ) : (
                        <Circle className="h-5 w-5 shrink-0 text-ink-tertiary" />
                      )}
                      <div>
                        <p className="text-sm font-semibold text-ink-primary">
                          {moduleTitle}
                        </p>
                        <p className="text-xs text-ink-tertiary">
                          {task.module?.question_count ?? 0} soal
                          {task.module?.estimated_time_min
                            ? ` • ~${task.module.estimated_time_min} menit`
                            : ""}
                          {isPassed && task.score !== null
                            ? ` • ${Math.round(task.score * 100)}%`
                            : ""}
                        </p>
                      </div>
                    </div>
                    {!isPassed && task.module_id && (
                      <Link href={`/drill/${task.module_id}`}>
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-lg border-2 border-ink-primary text-xs font-semibold"
                        >
                          {isFailed
                            ? "Ulangi"
                            : isInProgress
                              ? "Lanjut"
                              : "Mulai"}
                        </Button>
                      </Link>
                    )}
                    {isPassed && (
                      <span className="text-xs font-semibold text-success-text">
                        ✓ Lulus
                      </span>
                    )}
                  </NeuCard>
                )
              })}
            </div>

            {/* Continue button for in-progress task */}
            {currentCycle.plan_tasks.find(
              (t) => t.status === "in_progress",
            ) && (
              <Link
                href={`/drill/${currentCycle.plan_tasks.find((t) => t.status === "in_progress")?.module_id}`}
              >
                <Button className="mt-3 w-full h-11 rounded-xl bg-gaspol-primary font-semibold text-ink-inverse hover:bg-gaspol-primary-hover">
                  <PlayCircle className="mr-2 h-4 w-4" />
                  Lanjutkan
                </Button>
              </Link>
            )}
          </section>
        )}

        {/* === RECYCLE SECTION === */}
        {phase === "PLAN_ACTIVE" && !allTasksDone && (
          <NeuCard variant="flat" size="sm">
            <div className="flex items-center gap-3 text-ink-tertiary">
              <Lock className="h-5 w-5 shrink-0" />
              <p className="text-sm">
                Selesaikan semua tugas untuk membuka evaluasi ulang
              </p>
            </div>
          </NeuCard>
        )}

        {/* Recycle unlocked */}
        {allTasksDone && phase === "PLAN_ACTIVE" && (
          <NeuCard variant="lavender">
            <div className="text-center space-y-3">
              <RefreshCw className="mx-auto h-8 w-8 text-ink-secondary" />
              <div>
                <p className="text-base font-bold text-ink-primary">
                  Evaluasi Ulang Terbuka! 🔓
                </p>
                <p className="mt-1 text-sm text-ink-secondary">
                  Saatnya mengevaluasi kemajuanmu
                </p>
              </div>
              <Button
                onClick={() => handleGeneratePlan(true)}
                disabled={isGenerating}
                className="w-full h-12 rounded-xl bg-gaspol-primary text-[15px] font-semibold text-ink-inverse hover:bg-gaspol-primary-hover"
              >
                {isGenerating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="mr-2 h-4 w-4" />
                )}
                {isGenerating ? "Mempersiapkan..." : "Mulai Evaluasi Ulang"}
              </Button>
            </div>
          </NeuCard>
        )}

        {/* Recycle in-progress */}
        {phase === "RECYCLE_IN_PROGRESS" && recycleCheckpoint && (
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-ink-primary">
                🔄 Evaluasi Ulang
              </h2>
              <span className="text-xs font-medium text-ink-tertiary">
                {recycleCheckpoint.completed_module_ids?.length ?? 0}/
                {recycleCheckpoint.module_ids?.length ?? 0}
              </span>
            </div>
            <p className="mb-3 text-sm text-ink-secondary">
              Modul ini menguji skill yang masih lemah. Selesaikan semua untuk
              melihat kemajuanmu.
            </p>
            {recycleCheckpoint.module_ids?.map((moduleId) => {
              const isDone =
                recycleCheckpoint.completed_module_ids?.includes(moduleId)
              return (
                <Link key={moduleId} href={`/drill/${moduleId}`}>
                  <NeuCard
                    variant={isDone ? "mint" : "interactive"}
                    size="sm"
                    className="mb-2 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      {isDone ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-success-text" />
                      ) : (
                        <PlayCircle className="h-5 w-5 shrink-0 text-ink-tertiary" />
                      )}
                      <p className="text-sm font-semibold text-ink-primary">
                        Modul Evaluasi
                      </p>
                    </div>
                    {!isDone && (
                      <ChevronRight className="h-5 w-5 text-ink-tertiary" />
                    )}
                  </NeuCard>
                </Link>
              )
            })}
          </section>
        )}

        {/* Coverage summary */}
        {latestSnapshot?.coverage && (
          <NeuCard variant="default" size="sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-ink-primary">
                Cakupan Materi
              </p>
              <span className="text-xs text-ink-tertiary">
                {latestSnapshot.coverage.covered_microskills}/
                {latestSnapshot.coverage.total_microskills} skill
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-border-default">
              <div
                className="h-full rounded-full bg-success-text transition-all"
                style={{
                  width:
                    latestSnapshot.coverage.total_microskills > 0
                      ? `${(latestSnapshot.coverage.covered_microskills / latestSnapshot.coverage.total_microskills) * 100}%`
                      : "0%",
                }}
              />
            </div>
          </NeuCard>
        )}
      </div>
    </div>
  )
}
