"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { signupSchema, type SignupInput } from "@/lib/validations/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"

export default function SignupPage() {
  const [formData, setFormData] = useState<SignupInput>({
    displayName: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof SignupInput, string>>
  >({})
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  function updateField(field: keyof SignupInput, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }))
    setError(null)
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setFieldErrors({})

    // Validate with Zod
    const result = signupSchema.safeParse(formData)
    if (!result.success) {
      const errors: Partial<Record<keyof SignupInput, string>> = {}
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof SignupInput
        if (!errors[field]) errors[field] = issue.message
      })
      setFieldErrors(errors)
      setLoading(false)
      return
    }

    const supabase = createClient()

    const { data, error: signupError } = await supabase.auth.signUp({
      email: result.data.email,
      password: result.data.password,
      options: {
        data: {
          display_name: result.data.displayName,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (signupError) {
      if (signupError.message.includes("already registered")) {
        setError("Email sudah terdaftar. Silakan masuk.")
      } else {
        setError(signupError.message)
      }
      setLoading(false)
      return
    }

    if (data.user) {
      // Create profile
      const { error: profileError } = await supabase.from("profiles").insert({
        id: data.user.id,
        display_name: result.data.displayName,
        role: "student",
      })

      if (profileError) {
        console.error("Profile creation error:", profileError)
      }

      // Create user state
      const { error: stateError } = await supabase.from("user_state").insert({
        user_id: data.user.id,
        current_phase: "ONBOARDING",
      })

      if (stateError) {
        console.error("User state creation error:", stateError)
      }

      // Check if email confirmation is required
      if (data.user.identities?.length === 0) {
        setError("Email sudah terdaftar. Silakan masuk.")
        setLoading(false)
        return
      }

      if (!data.session) {
        // Email confirmation required
        setSuccess(true)
        setLoading(false)
        return
      }
    }

    toast.success("Akun berhasil dibuat!")
    router.push("/onboarding")
    router.refresh()
  }

  if (success) {
    return (
      <div className="w-full text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success-surface">
            <CheckCircle2 className="h-8 w-8 text-success-text" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Cek Email Kamu</h1>
          <p className="mt-3 text-sm text-ink-tertiary leading-relaxed">
            Kami sudah kirim link konfirmasi ke{" "}
            <span className="font-medium text-ink-primary">
              {formData.email}
            </span>
            . Klik link di email untuk mengaktifkan akun.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block text-sm font-medium text-gaspol-primary hover:underline"
          >
            Kembali ke halaman masuk
          </Link>
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight">🎯 Gaspol</h1>
          <p className="mt-2 text-sm text-ink-tertiary">
            Buat akun untuk mulai persiapan
          </p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nama</Label>
            <Input
              id="name"
              type="text"
              placeholder="Nama kamu"
              value={formData.displayName}
              onChange={(e) => updateField("displayName", e.target.value)}
              className={`h-12 rounded-xl border-2 ${
                fieldErrors.displayName
                  ? "border-error-border"
                  : "border-border-default"
              }`}
              autoComplete="name"
            />
            {fieldErrors.displayName && (
              <p className="text-xs text-error-text">
                {fieldErrors.displayName}
              </p>
            )}
          </div>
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
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Minimal 6 karakter"
              value={formData.password}
              onChange={(e) => updateField("password", e.target.value)}
              className={`h-12 rounded-xl border-2 ${
                fieldErrors.password
                  ? "border-error-border"
                  : "border-border-default"
              }`}
              autoComplete="new-password"
            />
            {fieldErrors.password && (
              <p className="text-xs text-error-text">{fieldErrors.password}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Konfirmasi Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="Ulangi password"
              value={formData.confirmPassword}
              onChange={(e) => updateField("confirmPassword", e.target.value)}
              className={`h-12 rounded-xl border-2 ${
                fieldErrors.confirmPassword
                  ? "border-error-border"
                  : "border-border-default"
              }`}
              autoComplete="new-password"
            />
            {fieldErrors.confirmPassword && (
              <p className="text-xs text-error-text">
                {fieldErrors.confirmPassword}
              </p>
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
            Daftar
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-tertiary">
          Sudah punya akun?{" "}
          <Link
            href="/login"
            className="font-medium text-gaspol-primary hover:underline"
          >
            Masuk
          </Link>
        </p>
    </div>
  )
}
