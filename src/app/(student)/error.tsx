"use client"

import { useEffect } from "react"
import { AlertTriangle, RefreshCw, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function StudentError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("Student route error:", error)
  }, [error])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-primary px-4">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-error-border bg-error-surface">
          <AlertTriangle className="h-8 w-8 text-error-text" />
        </div>
        <h2 className="mb-2 text-xl font-bold text-ink-primary">
          Oops, Ada Masalah
        </h2>
        <p className="mb-6 text-sm text-ink-secondary">
          Terjadi kesalahan saat memuat halaman. Coba muat ulang atau kembali ke
          halaman utama.
        </p>
        <div className="flex flex-col gap-3">
          <Button
            onClick={reset}
            className="h-12 w-full rounded-xl bg-gaspol-primary text-[15px] font-semibold text-ink-inverse shadow-(--shadow-soft) hover:bg-gaspol-primary-hover"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Muat Ulang
          </Button>
          <Link
            href="/plan"
            className="inline-flex h-12 items-center justify-center text-sm font-medium text-ink-secondary underline decoration-ink-tertiary underline-offset-4 hover:text-ink-primary"
          >
            <Home className="mr-1 h-4 w-4" />
            Ke Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
