import Link from "next/link"

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <h1 className="mb-2 text-4xl font-extrabold tracking-tight text-ink-primary">
          🎯 Gaspol
        </h1>
        <p className="mb-8 text-lg text-ink-secondary">
          Persiapan UTBK yang personal untukmu. Adaptive learning yang
          menyesuaikan dengan kemampuanmu.
        </p>
        <div className="flex flex-col gap-3">
          <Link
            href="/signup"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-gaspol-primary px-6 text-[15px] font-semibold text-ink-inverse shadow-[var(--shadow-card)] transition-all hover:bg-gaspol-primary-hover active:bg-gaspol-primary-active"
          >
            Mulai Persiapan
          </Link>
          <Link
            href="/login"
            className="inline-flex h-12 items-center justify-center rounded-xl border-2 border-border-default bg-white px-6 text-[15px] font-semibold text-ink-primary transition-all hover:bg-secondary"
          >
            Sudah punya akun? Masuk
          </Link>
        </div>
      </div>
    </main>
  )
}
