"use client"

import { useState } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/validations/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, ArrowLeft, Mail } from "lucide-react"

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleReset(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const result = resetPasswordSchema.safeParse({ email })
    if (!result.success) {
      setError(result.error.issues[0].message)
      setLoading(false)
      return
    }

    const supabase = createClient()
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      result.data.email,
      {
        redirectTo: `${window.location.origin}/auth/callback?next=/update-password`,
      },
    )

    if (resetError) {
      setError(resetError.message)
      setLoading(false)
      return
    }

    setSent(true)
    setLoading(false)
  }

  if (sent) {
    return (
      <div className="w-full text-center">
        <div className="w-full max-w-sm text-center mx-auto">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-info-surface">
            <Mail className="h-8 w-8 text-info-text" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Cek Email Kamu</h1>
          <p className="mt-3 text-sm text-ink-tertiary leading-relaxed">
            Jika akun dengan email{" "}
            <span className="font-medium text-ink-primary">{email}</span>{" "}
            terdaftar, kami sudah kirim link untuk reset password.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-gaspol-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke halaman masuk
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="w-full max-w-sm mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight">Reset Password</h1>
          <p className="mt-2 text-sm text-ink-tertiary">
            Masukkan email untuk menerima link reset password
          </p>
        </div>

        <form onSubmit={handleReset} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setError(null)
              }}
              className={`h-12 rounded-xl border-2 ${
                error ? "border-error-border" : "border-border-default"
              }`}
              autoComplete="email"
            />
          </div>

          {error && (
            <div className="rounded-xl border-2 border-error-border bg-error-surface p-3 text-sm text-error-text">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="h-12 w-full rounded-xl bg-gaspol-primary text-[15px] font-semibold text-ink-inverse shadow-[var(--shadow-soft)] hover:bg-gaspol-primary-hover"
          >
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Kirim Link Reset
          </Button>
        </form>

        <p className="mt-6 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1 text-sm font-medium text-gaspol-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke halaman masuk
          </Link>
        </p>
      </div>
    </div>
  )
}
