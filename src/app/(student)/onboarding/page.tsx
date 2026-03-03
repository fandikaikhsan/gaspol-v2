"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { NeuCard } from "@/components/shared/NeuCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import {
  Loader2,
  ChevronLeft,
  Calendar,
  Clock,
  GraduationCap,
  Search,
} from "lucide-react"

// ── Popular universities for quick selection ──
const POPULAR_UNIVERSITIES = [
  "UI - Universitas Indonesia",
  "ITB - Institut Teknologi Bandung",
  "UGM - Universitas Gadjah Mada",
  "UNPAD - Universitas Padjadjaran",
  "UNDIP - Universitas Diponegoro",
  "ITS - Institut Teknologi Sepuluh Nopember",
  "UB - Universitas Brawijaya",
  "UNAIR - Universitas Airlangga",
  "IPB - Institut Pertanian Bogor",
  "UNHAS - Universitas Hasanuddin",
]

const TIME_PRESETS = [30, 60, 90, 120] as const

function getDaysBetween(from: Date, to: Date): number {
  const diff = to.getTime() - from.getTime()
  return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)))
}

function formatDate(date: Date): string {
  return date.toISOString().split("T")[0]
}

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
]

const DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"]

// ── Simple calendar component ──
function MiniCalendar({
  selected,
  onSelect,
}: {
  selected: Date | null
  onSelect: (date: Date) => void
}) {
  const today = new Date()
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay()

  const cells: (number | null)[] = []
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  function prevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear((y) => y - 1)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear((y) => y + 1)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  function isDisabled(day: number) {
    const d = new Date(viewYear, viewMonth, day)
    d.setHours(0, 0, 0, 0)
    const t = new Date()
    t.setHours(0, 0, 0, 0)
    return d <= t
  }

  function isSelected(day: number) {
    if (!selected) return false
    return (
      selected.getFullYear() === viewYear &&
      selected.getMonth() === viewMonth &&
      selected.getDate() === day
    )
  }

  return (
    <div className="rounded-xl border-2 border-border-default bg-white p-4">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={prevMonth}
          className="rounded-lg p-1.5 hover:bg-surface-cream transition-colors"
        >
          <ChevronLeft className="h-5 w-5 text-ink-secondary" />
        </button>
        <span className="text-sm font-semibold text-ink-primary">
          {MONTH_NAMES[viewMonth]} {viewYear}
        </span>
        <button
          type="button"
          onClick={nextMonth}
          className="rounded-lg p-1.5 hover:bg-surface-cream transition-colors"
        >
          <ChevronLeft className="h-5 w-5 rotate-180 text-ink-secondary" />
        </button>
      </div>

      {/* Day headers */}
      <div className="mb-1 grid grid-cols-7 gap-1">
        {DAY_NAMES.map((d) => (
          <div
            key={d}
            className="text-center text-xs font-medium text-ink-tertiary"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) =>
          day === null ? (
            <div key={`empty-${i}`} />
          ) : (
            <button
              key={day}
              type="button"
              disabled={isDisabled(day)}
              onClick={() => onSelect(new Date(viewYear, viewMonth, day))}
              className={`flex h-9 w-full items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                isSelected(day)
                  ? "bg-gaspol-primary text-ink-inverse"
                  : isDisabled(day)
                    ? "text-ink-disabled cursor-not-allowed"
                    : "text-ink-primary hover:bg-gaspol-primary-subtle"
              }`}
            >
              {day}
            </button>
          ),
        )}
      </div>
    </div>
  )
}

// ── Main onboarding page ──
export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)

  // Step 2: Exam date
  const [examDate, setExamDate] = useState<Date | null>(null)

  // Step 3: Time budget
  const [timeBudget, setTimeBudget] = useState<number | null>(null)

  // Step 4: Target university
  const [targetUniversity, setTargetUniversity] = useState("")
  const [uniSearch, setUniSearch] = useState("")

  const packageDays = useMemo(() => {
    if (!examDate) return null
    return getDaysBetween(new Date(), examDate)
  }, [examDate])

  const filteredUniversities = useMemo(() => {
    if (!uniSearch.trim()) return POPULAR_UNIVERSITIES
    const q = uniSearch.toLowerCase()
    return POPULAR_UNIVERSITIES.filter((u) => u.toLowerCase().includes(q))
  }, [uniSearch])

  function canProceed(): boolean {
    switch (step) {
      case 0:
        return true // Welcome — always can proceed
      case 1:
        return examDate !== null
      case 2:
        return timeBudget !== null
      case 3:
        return true // Target university is optional
      default:
        return false
    }
  }

  function handleNext() {
    if (step < 3) {
      setStep((s) => s + 1)
    } else {
      handleSubmit()
    }
  }

  function handleBack() {
    if (step > 0) setStep((s) => s - 1)
  }

  async function handleSubmit() {
    if (!examDate || !timeBudget) {
      toast.error("Data belum lengkap.")
      return
    }

    setLoading(true)
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        toast.error("Sesi kamu sudah berakhir. Silakan login ulang.")
        router.push("/login")
        return
      }

      const days = getDaysBetween(new Date(), examDate)

      // Update profile
      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          exam_date: formatDate(examDate),
          package_days: days,
          time_budget_min: timeBudget,
          target_university: targetUniversity || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id)

      if (profileError) {
        console.error("Profile update error:", profileError)
        toast.error("Gagal menyimpan profil. Coba lagi.")
        setLoading(false)
        return
      }

      // Update user_state phase
      const { error: stateError } = await supabase
        .from("user_state")
        .update({
          current_phase: "BASELINE_ASSESSMENT_IN_PROGRESS",
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.id)

      if (stateError) {
        console.error("State update error:", stateError)
        toast.error("Gagal menyimpan. Coba lagi.")
        setLoading(false)
        return
      }

      toast.success("Persiapan dimulai! 🎯")
      router.push("/plan")
      router.refresh()
    } catch {
      toast.error("Terjadi kesalahan. Coba lagi.")
      setLoading(false)
    }
  }

  // Helper for time budget descriptions
  function getTimeBudgetHint(minutes: number): string {
    switch (minutes) {
      case 30:
        return "2-3 modul/hari"
      case 60:
        return "4-5 modul/hari"
      case 90:
        return "6-7 modul/hari"
      case 120:
        return "8-10 modul/hari"
      default:
        return ""
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-primary px-4 py-8">
      <div className="w-full max-w-md">
        {/* ── Step 0: Welcome ── */}
        {step === 0 && (
          <div className="flex flex-col items-center text-center">
            <div className="mb-6 text-6xl">🎯</div>
            <h1 className="mb-2 text-2xl font-bold tracking-tight text-ink-primary">
              Persiapan UTBK yang
              <br />
              personal untukmu
            </h1>
            <p className="mb-8 text-sm leading-relaxed text-ink-tertiary">
              Adaptive learning yang menyesuaikan
              <br />
              dengan kemampuanmu
            </p>
            <Button
              onClick={handleNext}
              className="h-12 w-full rounded-xl bg-gaspol-primary text-[15px] font-semibold text-ink-inverse shadow-[var(--shadow-soft)] hover:bg-gaspol-primary-hover"
            >
              Mulai Persiapan
            </Button>
            {/* Step dots */}
            <div className="mt-6 flex gap-2">
              {[0, 1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`h-2 w-2 rounded-full transition-colors ${
                    s <= step ? "bg-gaspol-primary" : "bg-border-subtle"
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── Step 1: Exam Date ── */}
        {step === 1 && (
          <div>
            <button
              type="button"
              onClick={handleBack}
              className="mb-4 flex items-center gap-1 text-sm text-ink-tertiary hover:text-ink-primary transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              Kembali
            </button>

            <div className="mb-1 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-gaspol-primary" />
              <h2 className="text-xl font-bold text-ink-primary">
                Kapan ujianmu?
              </h2>
            </div>
            <p className="mb-5 text-sm text-ink-tertiary">
              Pilih tanggal UTBK untuk menghitung waktu persiapanmu
            </p>

            <MiniCalendar selected={examDate} onSelect={setExamDate} />

            {examDate && packageDays !== null && (
              <NeuCard variant="mint" size="sm" className="mt-4 text-center">
                <p className="text-sm font-semibold text-ink-primary">
                  Kamu punya{" "}
                  <span className="text-gaspol-primary">
                    {packageDays} hari
                  </span>{" "}
                  untuk persiapan! 💪
                </p>
              </NeuCard>
            )}

            <Button
              onClick={handleNext}
              disabled={!canProceed()}
              className="mt-6 h-12 w-full rounded-xl bg-gaspol-primary text-[15px] font-semibold text-ink-inverse shadow-[var(--shadow-soft)] hover:bg-gaspol-primary-hover disabled:opacity-50"
            >
              Lanjut
            </Button>

            <div className="mt-4 flex justify-center gap-2">
              {[0, 1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`h-2 w-2 rounded-full transition-colors ${
                    s <= step ? "bg-gaspol-primary" : "bg-border-subtle"
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── Step 2: Time Budget ── */}
        {step === 2 && (
          <div>
            <button
              type="button"
              onClick={handleBack}
              className="mb-4 flex items-center gap-1 text-sm text-ink-tertiary hover:text-ink-primary transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              Kembali
            </button>

            <div className="mb-1 flex items-center gap-2">
              <Clock className="h-5 w-5 text-gaspol-primary" />
              <h2 className="text-xl font-bold text-ink-primary">
                Berapa lama bisa belajar setiap hari?
              </h2>
            </div>
            <p className="mb-5 text-sm text-ink-tertiary">
              Pilih waktu belajar harian yang realistis untukmu
            </p>

            <div className="grid grid-cols-2 gap-3">
              {TIME_PRESETS.map((minutes) => (
                <NeuCard
                  key={minutes}
                  variant={timeBudget === minutes ? "yellow" : "default"}
                  size="md"
                  className={`cursor-pointer text-center transition-all ${
                    timeBudget === minutes
                      ? "ring-2 ring-gaspol-primary"
                      : "hover:-translate-y-0.5 hover:shadow-elevated"
                  }`}
                  onClick={() => setTimeBudget(minutes)}
                >
                  <p className="text-2xl font-bold text-ink-primary">
                    {minutes}
                  </p>
                  <p className="text-xs text-ink-tertiary">menit/hari</p>
                </NeuCard>
              ))}
            </div>

            {timeBudget && (
              <NeuCard variant="cream" size="sm" className="mt-4">
                <p className="text-sm text-ink-secondary">
                  💡 {timeBudget} menit ={" "}
                  <span className="font-semibold">
                    {getTimeBudgetHint(timeBudget)}
                  </span>
                </p>
              </NeuCard>
            )}

            <Button
              onClick={handleNext}
              disabled={!canProceed()}
              className="mt-6 h-12 w-full rounded-xl bg-gaspol-primary text-[15px] font-semibold text-ink-inverse shadow-[var(--shadow-soft)] hover:bg-gaspol-primary-hover disabled:opacity-50"
            >
              Lanjut
            </Button>

            <div className="mt-4 flex justify-center gap-2">
              {[0, 1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`h-2 w-2 rounded-full transition-colors ${
                    s <= step ? "bg-gaspol-primary" : "bg-border-subtle"
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── Step 3: Target University ── */}
        {step === 3 && (
          <div>
            <button
              type="button"
              onClick={handleBack}
              className="mb-4 flex items-center gap-1 text-sm text-ink-tertiary hover:text-ink-primary transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              Kembali
            </button>

            <div className="mb-1 flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-gaspol-primary" />
              <h2 className="text-xl font-bold text-ink-primary">
                Mau masuk kampus mana?
              </h2>
            </div>
            <p className="mb-5 text-sm text-ink-tertiary">
              Kami akan membandingkan kesiapanmu dengan skor target
            </p>

            {/* Search input */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-tertiary" />
              <Input
                placeholder="Cari universitas..."
                value={uniSearch}
                onChange={(e) => setUniSearch(e.target.value)}
                className="h-12 rounded-xl border-2 border-border-default pl-10"
              />
            </div>

            {/* Selected university */}
            {targetUniversity && (
              <NeuCard variant="mint" size="sm" className="mb-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-ink-primary">
                    ✅ {targetUniversity}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTargetUniversity("")}
                    className="text-xs text-ink-tertiary hover:text-error-text"
                  >
                    Hapus
                  </button>
                </div>
              </NeuCard>
            )}

            {/* University list */}
            <div className="mb-2 text-xs font-medium text-ink-tertiary">
              Pilihan populer:
            </div>
            <div className="max-h-48 space-y-2 overflow-y-auto">
              {filteredUniversities.map((uni) => (
                <button
                  key={uni}
                  type="button"
                  onClick={() => setTargetUniversity(uni)}
                  className={`w-full rounded-xl border-2 p-3 text-left text-sm transition-all ${
                    targetUniversity === uni
                      ? "border-gaspol-primary bg-gaspol-primary-subtle font-semibold text-ink-primary"
                      : "border-border-subtle bg-white text-ink-secondary hover:border-border-default"
                  }`}
                >
                  {uni}
                </button>
              ))}
              {filteredUniversities.length === 0 && uniSearch.trim() && (
                <p className="py-3 text-center text-sm text-ink-tertiary">
                  Tidak ditemukan. Kamu bisa melewati langkah ini.
                </p>
              )}
            </div>

            {/* Action buttons */}
            <div className="mt-6 flex gap-3">
              <Button
                variant="outline"
                onClick={handleSubmit}
                disabled={loading}
                className="h-12 flex-1 rounded-xl border-2 border-border-default text-[15px] font-semibold text-ink-secondary"
              >
                Lewati dulu
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="h-12 flex-1 rounded-xl bg-gaspol-primary text-[15px] font-semibold text-ink-inverse shadow-[var(--shadow-soft)] hover:bg-gaspol-primary-hover"
              >
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                {targetUniversity ? "Mulai!" : "Lanjut"}
              </Button>
            </div>

            <div className="mt-4 flex justify-center gap-2">
              {[0, 1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`h-2 w-2 rounded-full transition-colors ${
                    s <= step ? "bg-gaspol-primary" : "bg-border-subtle"
                  }`}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
