"use client"

import { useState, useCallback, useEffect, useMemo, useRef } from "react"
import { Button } from "@/components/ui/button"
import { NeuCard } from "@/components/shared/NeuCard"
import { DifficultyBadge } from "@/components/shared/DifficultyBadge"
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Loader2,
  Trophy,
  XCircle,
  Clock,
  BookOpen,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import type {
  Question,
  ModuleType,
  DifficultyLevel,
  SubmitAttemptResponse,
  WeakSkill,
} from "@/types/database"

interface QuestionRunnerProps {
  questions: Question[]
  moduleId: string
  moduleType: ModuleType
  passThreshold: number
  moduleTitle: string
}

interface LocalResult {
  isCorrect: boolean
  pointsAwarded: number
  correctAnswer: { value: string | string[] | number | boolean; type?: string }
  explanation: { text: string; steps?: string[] } | null
}

interface ModuleResult {
  score: number
  passed: boolean
  weakSkills: WeakSkill[]
  totalPoints: number
}

export function QuestionRunner({
  questions,
  moduleId,
  moduleType,
  passThreshold,
  moduleTitle,
}: QuestionRunnerProps) {
  const router = useRouter()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [result, setResult] = useState<LocalResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [finalizing, setFinalizing] = useState(false)
  const [startTime, setStartTime] = useState<number>(Date.now())
  const [results, setResults] = useState<LocalResult[]>([])
  const [moduleResult, setModuleResult] = useState<ModuleResult | null>(null)
  const [showFloatingPoints, setShowFloatingPoints] = useState(false)
  const [elapsedSec, setElapsedSec] = useState(0)

  const currentQuestion = questions[currentIndex]
  const progress =
    questions.length > 0 ? ((currentIndex + 1) / questions.length) * 100 : 0

  // Timer
  const timerRef = useRef<NodeJS.Timeout>(null)
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setElapsedSec((p) => p + 1)
    }, 1000)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  // Reset on question change
  useEffect(() => {
    setStartTime(Date.now())
    setSelectedOption(null)
    setResult(null)
  }, [currentIndex])

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}:${s.toString().padStart(2, "0")}`
  }

  const handleSubmitAnswer = useCallback(async () => {
    if (!selectedOption || !currentQuestion) return

    setLoading(true)
    const timeSpent = Math.round((Date.now() - startTime) / 1000)

    try {
      const res = await fetch("/api/submit-attempt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: currentQuestion.id,
          moduleId,
          moduleType,
          userAnswer: selectedOption,
          timeSpent,
        }),
      })

      if (!res.ok) throw new Error("Failed to submit")

      const data: SubmitAttemptResponse = await res.json()
      const localResult: LocalResult = {
        isCorrect: data.isCorrect,
        pointsAwarded: data.pointsAwarded,
        correctAnswer: data.correctAnswer,
        explanation: data.explanation,
      }
      setResult(localResult)
      setResults((prev) => [...prev, localResult])

      if (data.pointsAwarded > 0) {
        setShowFloatingPoints(true)
        setTimeout(() => setShowFloatingPoints(false), 1200)
      }
    } catch {
      toast.error("Gagal menyimpan jawaban. Coba lagi.")
    } finally {
      setLoading(false)
    }
  }, [selectedOption, currentQuestion, moduleId, moduleType, startTime])

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1)
    } else {
      handleFinalize()
    }
  }, [currentIndex, questions.length])

  const handleFinalize = useCallback(async () => {
    setFinalizing(true)
    try {
      const res = await fetch("/api/finalize-module", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moduleId, moduleType }),
      })

      if (!res.ok) throw new Error("Failed to finalize")

      const data = await res.json()
      if (timerRef.current) clearInterval(timerRef.current)

      const correct =
        results.filter((r) => r.isCorrect).length + (result?.isCorrect ? 1 : 0)
      const total = results.length + (result ? 1 : 0)
      const totalPts =
        results.reduce((s, r) => s + r.pointsAwarded, 0) +
        (result?.pointsAwarded ?? 0)
      const score = total > 0 ? correct / total : 0

      setModuleResult({
        score,
        passed: data.passed ?? score >= passThreshold,
        weakSkills: data.weakSkills ?? [],
        totalPoints: totalPts,
      })
    } catch {
      toast.error("Gagal menyelesaikan modul.")
      // Show summary anyway
      const correct = results.filter((r) => r.isCorrect).length
      const total = results.length
      const totalPts = results.reduce((s, r) => s + r.pointsAwarded, 0)
      setModuleResult({
        score: total > 0 ? correct / total : 0,
        passed: false,
        weakSkills: [],
        totalPoints: totalPts,
      })
    } finally {
      setFinalizing(false)
    }
  }, [moduleId, moduleType, results, result, passThreshold])

  // === MODULE RESULT SCREEN ===
  if (moduleResult) {
    const correct = results.filter((r) => r.isCorrect).length
    const scorePercent = Math.round(moduleResult.score * 100)

    return (
      <div className="min-h-screen bg-surface-primary">
        <div className="mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            {/* Icon */}
            <div className="mb-4 text-5xl">
              {moduleResult.passed ? "🎉" : "💪"}
            </div>

            {/* Title */}
            <h1 className="text-2xl font-bold text-ink-primary">
              {moduleResult.passed ? "MODUL SELESAI!" : "HAMPIR LULUS!"}
            </h1>

            {/* Score ring */}
            <div className="my-6">
              <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border-4 border-ink-primary bg-surface-primary">
                <span
                  className={cn(
                    "text-3xl font-bold",
                    moduleResult.passed
                      ? "text-success-text"
                      : "text-warning-text",
                  )}
                >
                  {scorePercent}%
                </span>
              </div>
              <p className="mt-2 text-sm text-ink-tertiary">
                {moduleResult.passed
                  ? `Lulus: min. ${Math.round(passThreshold * 100)}%`
                  : `Perlu: min. ${Math.round(passThreshold * 100)}%`}
              </p>
            </div>

            {/* Stats */}
            <NeuCard variant="default" className="mb-4">
              <div className="text-left space-y-2">
                <p className="text-sm font-semibold text-ink-primary">
                  📊 Performa
                </p>
                <div className="flex justify-between text-sm">
                  <span className="text-ink-tertiary">Benar</span>
                  <span className="font-medium text-ink-primary">
                    {correct}/{results.length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-ink-tertiary">Waktu</span>
                  <span className="font-medium text-ink-primary">
                    {formatTime(elapsedSec)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-ink-tertiary">Poin skill</span>
                  <span className="font-bold text-gaspol-primary">
                    +{moduleResult.totalPoints}
                  </span>
                </div>
              </div>
            </NeuCard>

            {/* Weak skills (on failure) */}
            {!moduleResult.passed && moduleResult.weakSkills.length > 0 && (
              <NeuCard variant="cream" className="mb-4">
                <p className="mb-2 text-left text-sm font-semibold text-ink-primary">
                  Sebelum coba lagi, pelajari konsep:
                </p>
                <div className="space-y-2">
                  {moduleResult.weakSkills.slice(0, 5).map((skill) => (
                    <button
                      key={skill.skill_id}
                      onClick={() => router.push(`/review/${skill.skill_id}`)}
                      className="flex w-full items-center justify-between rounded-lg border border-border-default bg-white p-2.5 text-left text-sm hover:bg-surface-cream transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-ink-tertiary" />
                        {skill.skill_name}
                      </span>
                      <ChevronRight className="h-4 w-4 text-ink-tertiary" />
                    </button>
                  ))}
                </div>
              </NeuCard>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              {!moduleResult.passed && (
                <Button
                  variant="outline"
                  className="flex-1 h-12 rounded-xl border-2 border-ink-primary font-semibold"
                  onClick={() => router.push("/review")}
                >
                  Pelajari Dulu
                </Button>
              )}
              <Button
                className="flex-1 h-12 rounded-xl bg-gaspol-primary font-semibold text-ink-inverse hover:bg-gaspol-primary-hover"
                onClick={() => router.push("/plan")}
              >
                {moduleResult.passed ? "Kembali ke Plan" : "Coba Lagi"}
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    )
  }

  // === LOADING / FINALIZING ===
  if (finalizing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-primary">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-gaspol-primary" />
          <p className="mt-3 text-sm text-ink-secondary">Menghitung hasil...</p>
        </div>
      </div>
    )
  }

  if (!currentQuestion) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-primary">
        <p className="text-ink-secondary">Memuat soal...</p>
      </div>
    )
  }

  const options = currentQuestion.options ?? []
  const correctValue = result?.correctAnswer?.value

  return (
    <div className="flex min-h-screen flex-col bg-surface-primary">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-surface-primary">
        <div className="flex items-center justify-between px-4 py-3">
          <button
            onClick={() => {
              if (confirm("Yakin keluar? Progress akan tersimpan.")) {
                router.push("/drill")
              }
            }}
            className="flex items-center gap-1 text-sm text-ink-secondary"
          >
            <ArrowLeft className="h-4 w-4" />
            {moduleTitle}
          </button>
          <div className="flex items-center gap-3 text-sm text-ink-tertiary">
            <span>
              Soal {currentIndex + 1}/{questions.length}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatTime(elapsedSec)}
            </span>
          </div>
        </div>
        {/* Progress bar */}
        <div className="h-1.5 w-full bg-border-default">
          <div
            className="h-full bg-gaspol-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Floating points */}
      <AnimatePresence>
        {showFloatingPoints && result && result.pointsAwarded > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: 1, y: -20 }}
            exit={{ opacity: 0, y: -40 }}
            className="fixed right-6 top-16 z-50 text-lg font-bold text-gaspol-primary"
          >
            +{result.pointsAwarded} pts
          </motion.div>
        )}
      </AnimatePresence>

      {/* Question content */}
      <div className="flex-1 px-4 py-4">
        <div className="mx-auto space-y-4">
          {/* Difficulty */}
          <DifficultyBadge
            difficulty={currentQuestion.difficulty_level}
            showPoints
          />

          {/* Question text */}
          <NeuCard variant="default">
            <p className="text-[15px] leading-relaxed text-ink-primary whitespace-pre-wrap">
              {currentQuestion.question_text}
            </p>
          </NeuCard>

          {/* Options */}
          <div className="space-y-2.5">
            {options.map((option, index) => {
              const optionId = option.id ?? String.fromCharCode(65 + index)
              const optionLabel =
                option.label ?? String.fromCharCode(65 + index)
              const isSelected = selectedOption === optionId
              const isCorrect = result && String(correctValue) === optionId
              const isWrong = result && isSelected && !result.isCorrect

              return (
                <button
                  key={optionId}
                  onClick={() => !result && setSelectedOption(optionId)}
                  disabled={!!result}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all",
                    !result && isSelected
                      ? "border-gaspol-primary bg-gaspol-primary/5 shadow-card"
                      : !result
                        ? "border-border-default bg-white hover:border-ink-primary"
                        : isCorrect
                          ? "border-success-text bg-success-surface"
                          : isWrong
                            ? "border-error-text bg-error-surface"
                            : "border-border-default bg-white opacity-50",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold",
                      !result && isSelected
                        ? "border-gaspol-primary bg-gaspol-primary text-white"
                        : isCorrect
                          ? "border-success-text bg-success-text text-white"
                          : isWrong
                            ? "border-error-text bg-error-text text-white"
                            : "border-ink-primary text-ink-primary",
                    )}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : isWrong ? (
                      <XCircle className="h-4 w-4" />
                    ) : (
                      optionLabel
                    )}
                  </span>
                  <span className="pt-1 text-sm leading-relaxed text-ink-primary">
                    {option.text}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Explanation */}
          {result && result.explanation && (
            <NeuCard variant="sky" size="sm">
              <p className="mb-1 text-sm font-semibold text-info-text">
                Penjelasan:
              </p>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {result.explanation.text}
              </p>
              {result.explanation.steps &&
                result.explanation.steps.length > 0 && (
                  <ol className="mt-2 list-inside list-decimal space-y-1 text-sm text-ink-secondary">
                    {result.explanation.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                )}
            </NeuCard>
          )}
        </div>
      </div>

      {/* Bottom action */}
      <div className="sticky bottom-0 bg-surface-primary px-4 pb-6 pt-3">
        <div className="mx-auto">
          {!result ? (
            <Button
              onClick={handleSubmitAnswer}
              disabled={!selectedOption || loading}
              className="h-12 w-full rounded-xl bg-gaspol-primary text-[15px] font-semibold text-ink-inverse hover:bg-gaspol-primary-hover disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Periksa Jawaban
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              className="h-12 w-full rounded-xl bg-gaspol-primary text-[15px] font-semibold text-ink-inverse hover:bg-gaspol-primary-hover"
            >
              {currentIndex < questions.length - 1 ? (
                <>
                  Soal Berikutnya
                  <ArrowRight className="ml-1 h-4 w-4" />
                </>
              ) : (
                "Lihat Hasil"
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
