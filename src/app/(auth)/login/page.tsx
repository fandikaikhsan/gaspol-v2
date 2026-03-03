"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { loginSchema, type LoginInput } from "@/lib/validations/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

export default function LoginPage() {
  const [formData, setFormData] = useState<LoginInput>({
    email: "",
    password: "",
  })
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof LoginInput, string>>
  >({})
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()

  // Show error from callback
  const callbackError = searchParams.get("error")
  const resetSuccess = searchParams.get("reset")

  function updateField(field: keyof LoginInput, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }))
    setError(null)
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setFieldErrors({})

    // Validate with Zod
    const result = loginSchema.safeParse(formData)
    if (!result.success) {
      const errors: Partial<Record<keyof LoginInput, string>> = {}
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof LoginInput
        if (!errors[field]) errors[field] = issue.message
      })
      setFieldErrors(errors)
      setLoading(false)
      return
    }

    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: result.data.email,
      password: result.data.password,
    })

    if (authError) {
      if (authError.message.includes("Invalid login credentials")) {
        setError("Email atau password salah")
      } else if (authError.message.includes("Email not confirmed")) {
        setError("Email belum dikonfirmasi. Cek inbox kamu.")
      } else {
        setError(authError.message)
      }
      setLoading(false)
      return
    }

    toast.success("Berhasil masuk!")
    router.push("/plan")
    router.refresh()
  }

  return (
    <div className="w-full">
      <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight">🎯 Gaspol</h1>
          <p className="mt-2 text-sm text-ink-tertiary">Masuk ke akun kamu</p>
        </div>

        {callbackError && (
          <div className="mb-4 rounded-xl border-2 border-error-border bg-error-surface p-3 text-sm text-error-text">
            {callbackError === "auth_callback_failed"
              ? "Autentikasi gagal. Silakan coba lagi."
              : callbackError === "verification_failed"
                ? "Verifikasi email gagal. Silakan minta ulang."
                : "Terjadi kesalahan."}
          </div>
        )}

        {resetSuccess && (
          <div className="mb-4 rounded-xl border-2 border-success-border bg-success-surface p-3 text-sm text-success-text">
            Password berhasil diubah. Silakan masuk.
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="nama@email.com"
              value={formData.email}
              onChange={(e) => updateField("email", e.target.value)}
              className={`h-12 rounded-xl border-2 ${
                fieldErrors.email
                  ? "border-error-border"
                  : "border-border-default"
              }`}
              autoComplete="email"
            />
            {fieldErrors.email && (
              <p className="text-xs text-error-text">{fieldErrors.email}</p>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link
                href="/reset-password"
                className="text-xs text-gaspol-primary hover:underline"
              >
                Lupa password?
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              placeholder="Masukkan password"
              value={formData.password}
              onChange={(e) => updateField("password", e.target.value)}
              className={`h-12 rounded-xl border-2 ${
                fieldErrors.password
                  ? "border-error-border"
                  : "border-border-default"
              }`}
              autoComplete="current-password"
            />
            {fieldErrors.password && (
              <p className="text-xs text-error-text">{fieldErrors.password}</p>
            )}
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
            Masuk
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-tertiary">
          Belum punya akun?{" "}
          <Link
            href="/signup"
            className="font-medium text-gaspol-primary hover:underline"
          >
            Daftar
          </Link>
        </p>
    </div>
  )
}
