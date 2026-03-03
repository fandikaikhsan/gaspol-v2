import { createClient } from "@/lib/supabase/server"
import { NeuCard } from "@/components/shared/NeuCard"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Calendar, BookOpen } from "lucide-react"
import type { Exam } from "@/types/database"

export const dynamic = "force-dynamic"

export default async function AdminExamsPage() {
  const supabase = await createClient()
  const { data: exams } = await supabase
    .from("exams")
    .select("*")
    .order("year", { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-primary">Kelola Ujian</h1>
          <p className="text-ink-secondary text-sm mt-1">
            {exams?.length ?? 0} ujian terdaftar
          </p>
        </div>
        <Button className="bg-gaspol-primary text-white border-2 border-ink-primary shadow-card hover:shadow-elevated">
          <Plus className="h-4 w-4 mr-2" />
          Tambah Ujian
        </Button>
      </div>

      <div className="grid gap-4">
        {exams && exams.length > 0 ? (
          exams.map((exam: Exam) => (
            <NeuCard key={exam.id} variant="default" size="md">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-surface-sky flex items-center justify-center border-2 border-ink-primary shrink-0">
                    <BookOpen className="h-5 w-5 text-ink-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-ink-primary">{exam.name}</h3>
                    <p className="text-ink-secondary text-sm mt-0.5">
                      Kode: {exam.code}
                    </p>
                    {exam.description && (
                      <p className="text-ink-tertiary text-xs mt-1 line-clamp-2">
                        {exam.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    className={
                      exam.status === "published"
                        ? "bg-surface-mint text-ink-primary border border-ink-primary"
                        : "bg-surface-cream text-ink-secondary border border-ink-primary"
                    }
                  >
                    {exam.status}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center gap-4 mt-3 text-xs text-ink-tertiary">
                {exam.year && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    Tahun {exam.year}
                  </span>
                )}
                {exam.default_exam_date && (
                  <span>
                    Tanggal:{" "}
                    {new Date(exam.default_exam_date).toLocaleDateString(
                      "id-ID",
                    )}
                  </span>
                )}
              </div>
            </NeuCard>
          ))
        ) : (
          <NeuCard variant="cream" size="lg" className="border-dashed">
            <div className="text-center py-4">
              <BookOpen className="h-10 w-10 text-ink-tertiary mx-auto mb-2" />
              <p className="text-ink-secondary font-medium">
                Belum ada data ujian
              </p>
              <p className="text-ink-tertiary text-sm mt-1">
                Klik &quot;Tambah Ujian&quot; untuk mulai
              </p>
            </div>
          </NeuCard>
        )}
      </div>
    </div>
  )
}
