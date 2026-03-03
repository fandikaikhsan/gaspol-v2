import Link from "next/link"
import { Search, Home } from "lucide-react"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-border-default bg-surface-secondary">
          <Search className="h-8 w-8 text-ink-tertiary" />
        </div>
        <h1 className="mb-1 text-5xl font-extrabold text-ink-primary">404</h1>
        <h2 className="mb-2 text-xl font-bold text-ink-primary">
          Halaman Tidak Ditemukan
        </h2>
        <p className="mb-6 text-sm text-ink-secondary">
          Halaman yang kamu cari tidak ada atau sudah dipindahkan.
        </p>
        <Link
          href="/"
          className="inline-flex h-12 items-center justify-center rounded-xl bg-gaspol-primary px-6 text-[15px] font-semibold text-ink-inverse shadow-(--shadow-soft) transition-all hover:bg-gaspol-primary-hover"
        >
          <Home className="mr-2 h-4 w-4" />
          Ke Beranda
        </Link>
      </div>
    </div>
  )
}
