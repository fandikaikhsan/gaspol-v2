import { NeuCard } from "@/components/shared/NeuCard"
import { createClient } from "@/lib/supabase/server"
import {
  BookOpen,
  FileQuestion,
  Layers,
  Package,
  FileText,
  ArrowRight,
} from "lucide-react"

export const dynamic = "force-dynamic"
import Link from "next/link"

const adminCards = [
  {
    title: "Ujian",
    description: "Kelola data ujian dan konfigurasi",
    icon: BookOpen,
    href: "/admin/exams",
    variant: "sky" as const,
    countKey: "exams",
  },
  {
    title: "Taksonomi",
    description: "Kelola pohon taksonomi 5-level",
    icon: Layers,
    href: "/admin/taxonomy",
    variant: "lavender" as const,
    countKey: "taxonomy",
  },
  {
    title: "Soal",
    description: "Bank soal, jawaban, dan penjelasan",
    icon: FileQuestion,
    href: "/admin/questions",
    variant: "yellow" as const,
    countKey: "questions",
  },
  {
    title: "Modul",
    description: "Modul baseline, drill, dan recycle",
    icon: Package,
    href: "/admin/modules",
    variant: "mint" as const,
    countKey: "modules",
  },
  {
    title: "Materi",
    description: "Kartu materi review per micro-skill",
    icon: FileText,
    href: "/admin/materials",
    variant: "cream" as const,
    countKey: "materials",
  },
]

export default async function AdminDashboard() {
  const supabase = await createClient()

  // Fetch counts in parallel
  const [examsRes, taxonomyRes, questionsRes, modulesRes, materialsRes] =
    await Promise.all([
      supabase.from("exams").select("id", { count: "exact", head: true }),
      supabase
        .from("taxonomy_nodes")
        .select("id", { count: "exact", head: true }),
      supabase.from("questions").select("id", { count: "exact", head: true }),
      supabase.from("modules").select("id", { count: "exact", head: true }),
      supabase
        .from("material_cards")
        .select("id", { count: "exact", head: true }),
    ])

  const counts: Record<string, number> = {
    exams: examsRes.count ?? 0,
    taxonomy: taxonomyRes.count ?? 0,
    questions: questionsRes.count ?? 0,
    modules: modulesRes.count ?? 0,
    materials: materialsRes.count ?? 0,
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink-primary">Admin Dashboard</h1>
        <p className="text-ink-secondary text-sm mt-1">
          Kelola konten dan konfigurasi platform Gaspol
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {adminCards.map((card) => (
          <NeuCard key={card.countKey} variant={card.variant} size="sm">
            <p className="text-2xl font-bold text-ink-primary">
              {counts[card.countKey]}
            </p>
            <p className="text-xs text-ink-secondary mt-0.5">{card.title}</p>
          </NeuCard>
        ))}
      </div>

      {/* Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {adminCards.map((card) => (
          <Link key={card.href} href={card.href}>
            <NeuCard variant="interactive" size="md" className="h-full group">
              <div className="flex items-start justify-between mb-3">
                <div
                  className={`w-11 h-11 rounded-xl bg-${card.variant === "sky" ? "surface-sky" : card.variant === "lavender" ? "surface-lavender" : card.variant === "yellow" ? "surface-yellow" : card.variant === "mint" ? "surface-mint" : "surface-cream"} flex items-center justify-center border-2 border-ink-primary`}
                >
                  <card.icon className="h-5 w-5 text-ink-primary" />
                </div>
                <ArrowRight className="h-4 w-4 text-ink-tertiary group-hover:text-ink-primary group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="font-bold text-ink-primary">{card.title}</h3>
              <p className="text-ink-secondary text-sm mt-1">
                {card.description}
              </p>
              <p className="text-ink-tertiary text-xs mt-2">
                {counts[card.countKey]} item
              </p>
            </NeuCard>
          </Link>
        ))}
      </div>
    </div>
  )
}
