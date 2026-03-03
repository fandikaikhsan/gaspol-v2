import { BottomNav } from "@/components/navigation/BottomNav"

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen w-full flex-col pb-16">
      <main className="flex-1 w-full">{children}</main>
      <BottomNav />
    </div>
  )
}
