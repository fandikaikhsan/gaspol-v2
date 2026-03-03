"use client"

import { useMemo } from "react"
import { NeuCard } from "@/components/shared/NeuCard"
import { ReadinessRing } from "@/components/shared/ReadinessRing"
import { EmptyState } from "@/components/shared/EmptyState"
import {
  BarChart3,
  Target,
  TrendingUp,
  Zap,
  AlertTriangle,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronRight,
} from "lucide-react"
import Link from "next/link"
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts"
import type {
  AnalyticsSnapshot,
  Profile,
  UserSkillState,
  TaxonomyNode,
} from "@/types/database"

interface AnalyticsPageClientProps {
  snapshot: AnalyticsSnapshot | null
  profile: Profile | null
  userSkillStates: UserSkillState[]
  taxonomyNodes: TaxonomyNode[]
}

const COVERAGE_THRESHOLD = 20

const CONSTRUCT_LABELS: Record<string, string> = {
  attention: "Attention",
  reading: "Reading",
  reasoning: "Reasoning",
  computation: "Computation",
  speed: "Speed",
}

export function AnalyticsPageClient({
  snapshot,
  profile,
  userSkillStates,
  taxonomyNodes,
}: AnalyticsPageClientProps) {
  // Taxonomy name lookup
  const taxonomyNames = useMemo(() => {
    const map = new Map<string, string>()
    for (const node of taxonomyNodes) {
      map.set(node.id, node.name)
    }
    return map
  }, [taxonomyNodes])

  // Strongest and weakest skills
  const { strongSkills, weakSkills } = useMemo(() => {
    const attempted = userSkillStates.filter((s) => s.attempts_count > 0)
    const sorted = [...attempted].sort(
      (a, b) => (b.accuracy ?? 0) - (a.accuracy ?? 0),
    )
    return {
      strongSkills: sorted.slice(0, 5),
      weakSkills: sorted.slice(-5).reverse(),
    }
  }, [userSkillStates])

  // Radar chart data from constructs
  const radarData = useMemo(() => {
    if (!snapshot?.constructs) return []
    return Object.entries(snapshot.constructs).map(([key, value]) => ({
      construct: CONSTRUCT_LABELS[key] ?? key,
      value: Math.round(value * 100),
      fullMark: 100,
    }))
  }, [snapshot])

  const readiness = snapshot?.readiness ?? 0
  const coverage = snapshot?.coverage
  const coveredSkills = coverage?.covered_microskills ?? 0
  const totalSkills = coverage?.total_microskills ?? 0
  const totalPoints = coverage?.total_points_earned ?? 0

  return (
    <div className="min-h-screen bg-surface-primary pb-24">
      <div className="mx-auto px-4 pt-4 space-y-4">
        {/* Header */}
        <p className="text-sm text-ink-secondary">
          Ringkasan performa belajarmu
        </p>

        {/* Readiness Score */}
        <NeuCard variant="lavender" size="lg">
          <div className="flex flex-col items-center text-center">
            <ReadinessRing percentage={readiness} size={128} strokeWidth={10} />
            <p className="mt-3 text-lg font-bold text-ink-primary">
              Tingkat Kesiapan UTBK
            </p>
            {profile?.target_university && (
              <p className="text-sm text-ink-secondary mt-1">
                Target: {profile.target_university}
                {profile.target_major ? ` — ${profile.target_major}` : ""}
              </p>
            )}
            {snapshot?.target_campus_score != null && (
              <div className="mt-2 flex items-center gap-3 text-xs text-ink-tertiary">
                <span>
                  Skor dibutuhkan:{" "}
                  {Math.round(snapshot.target_campus_score * 100)}%
                </span>
                {snapshot.readiness_vs_target != null && (
                  <span
                    className={
                      snapshot.readiness_vs_target >= 0
                        ? "text-success-text font-medium"
                        : "text-error-text font-medium"
                    }
                  >
                    Gap: {snapshot.readiness_vs_target >= 0 ? "+" : ""}
                    {Math.round(snapshot.readiness_vs_target * 100)}%
                  </span>
                )}
              </div>
            )}
          </div>
        </NeuCard>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 gap-3">
          <NeuCard variant="sky" size="sm">
            <div className="flex flex-col items-center text-center gap-1">
              <Target className="h-5 w-5 text-blue-600" />
              <p className="text-xl font-bold text-ink-primary">
                {coveredSkills}/{totalSkills}
              </p>
              <p className="text-xs text-ink-secondary">Skill Tercakup</p>
            </div>
          </NeuCard>
          <NeuCard variant="mint" size="sm">
            <div className="flex flex-col items-center text-center gap-1">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <p className="text-xl font-bold text-ink-primary">
                {Math.round((snapshot?.readiness ?? 0) * 100)}%
              </p>
              <p className="text-xs text-ink-secondary">Akurasi Keseluruhan</p>
            </div>
          </NeuCard>
          <NeuCard variant="yellow" size="sm">
            <div className="flex flex-col items-center text-center gap-1">
              <Zap className="h-5 w-5 text-amber-600" />
              <p className="text-xl font-bold text-ink-primary">
                {totalPoints}
              </p>
              <p className="text-xs text-ink-secondary">Total Poin</p>
            </div>
          </NeuCard>
          <NeuCard variant="cream" size="sm">
            <div className="flex flex-col items-center text-center gap-1">
              <BarChart3 className="h-5 w-5 text-ink-secondary" />
              <p className="text-xl font-bold text-ink-primary">
                {userSkillStates.reduce((a, s) => a + s.attempts_count, 0)}
              </p>
              <p className="text-xs text-ink-secondary">Total Latihan</p>
            </div>
          </NeuCard>
        </div>

        {/* Cognitive Profile Radar */}
        {radarData.length > 0 && (
          <NeuCard variant="default" size="lg">
            <div className="flex items-center gap-2 mb-3">
              <Brain className="h-5 w-5 text-purple-600" />
              <p className="text-sm font-bold text-ink-primary">
                COGNITIVE PROFILE
              </p>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                <PolarGrid stroke="#E5E7EB" />
                <PolarAngleAxis
                  dataKey="construct"
                  tick={{ fontSize: 11, fill: "#6B7280" }}
                />
                <PolarRadiusAxis
                  domain={[0, 100]}
                  tick={false}
                  axisLine={false}
                />
                <Radar
                  name="Score"
                  dataKey="value"
                  stroke="#7C3AED"
                  fill="#7C3AED"
                  fillOpacity={0.25}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </NeuCard>
        )}

        {/* Coverage by Topic */}
        {coverage && coverage.by_topic.length > 0 && (
          <NeuCard variant="default" size="lg">
            <p className="text-sm font-bold text-ink-primary mb-3">
              📊 CAKUPAN PER TOPIK
            </p>
            <div className="space-y-3">
              {coverage.by_topic.map((topic) => {
                const pct =
                  topic.total_skills > 0
                    ? (topic.covered_skills / topic.total_skills) * 100
                    : 0
                return (
                  <div key={topic.topic_id}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-ink-primary truncate">
                        {topic.topic_name}
                      </span>
                      <span className="text-xs text-ink-tertiary shrink-0">
                        {topic.covered_skills}/{topic.total_skills}
                      </span>
                    </div>
                    <div className="h-2 bg-border-default rounded-full overflow-hidden">
                      <div
                        className="h-full bg-info-text rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
            <p className="text-xs text-ink-tertiary text-center mt-3">
              Total: {coveredSkills}/{totalSkills} skills covered (
              {totalSkills > 0
                ? Math.round((coveredSkills / totalSkills) * 100)
                : 0}
              %)
            </p>
          </NeuCard>
        )}

        {/* Focus Areas - Weak Skills */}
        {snapshot?.weak_skills && snapshot.weak_skills.length > 0 ? (
          <NeuCard variant="default" size="lg">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              <p className="text-sm font-bold text-ink-primary">
                FOKUS AREA (Top 5 Lemah)
              </p>
            </div>
            <div className="space-y-2">
              {snapshot.weak_skills.slice(0, 5).map((ws, i) => (
                <Link
                  key={ws.skill_id}
                  href={`/review/${ws.skill_id}`}
                  className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-surface-cream transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-bold text-ink-tertiary w-5">
                      {i + 1}.
                    </span>
                    <span className="text-sm text-ink-primary truncate">
                      {ws.skill_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-ink-tertiary">
                      {ws.current_points}/{COVERAGE_THRESHOLD} pts
                    </span>
                    <BookOpen className="h-4 w-4 text-info-text" />
                  </div>
                </Link>
              ))}
            </div>
          </NeuCard>
        ) : snapshot && userSkillStates.length > 0 ? (
          <NeuCard variant="mint" size="md">
            <div className="text-center space-y-2">
              <CheckCircle2 className="mx-auto h-8 w-8 text-success-text" />
              <p className="text-sm font-bold text-ink-primary">
                Semua skill tercakup! 🎉
              </p>
              <p className="text-xs text-ink-secondary">
                Kamu sudah menguasai semua skill. Luar biasa!
              </p>
            </div>
          </NeuCard>
        ) : null}

        {/* Target university prompt */}
        {snapshot && !profile?.target_university && (
          <NeuCard variant="cream" size="sm">
            <Link href="/settings" className="flex items-center gap-3">
              <Target className="h-5 w-5 text-gaspol-primary shrink-0" />
              <div>
                <p className="text-sm font-medium text-ink-primary">
                  Pilih kampus target
                </p>
                <p className="text-xs text-ink-tertiary">
                  Bandingkan kesiapanmu dengan skor target kampus
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-ink-tertiary shrink-0 ml-auto" />
            </Link>
          </NeuCard>
        )}

        {/* Empty state */}
        {!snapshot && userSkillStates.length === 0 && (
          <EmptyState
            icon={BarChart3}
            title="Belum ada data"
            description="Mulai latihan untuk melihat analitik performa kamu"
          />
        )}

        {/* Snapshot timestamp */}
        {snapshot && (
          <p className="text-xs text-ink-tertiary text-center">
            Terakhir diperbarui:{" "}
            {new Date(snapshot.created_at).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        )}
      </div>
    </div>
  )
}
