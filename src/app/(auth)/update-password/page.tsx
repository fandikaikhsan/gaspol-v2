"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import {
  updatePasswordSchema,
  type UpdatePasswordInput,
} from "@/lib/validations/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

export default function UpdatePasswordPage() {
  const [formData, setFormData] = useState<UpdatePasswordInput>({
    password: "",
    confirmPassword: "",
  })
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof UpdatePasswordInput, string>>
  >({})
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  function updateField(field: keyof UpdatePasswordInput, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }))
    setError(null)
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setFieldErrors({})

    const result = updatePasswordSchema.safeParse(formData)
    if (!result.success) {
      const errors: Partial<Record<keyof UpdatePasswordInput, string>> = {}
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof UpdatePasswordInput
        if (!errors[field]) errors[field] = issue.message
      })
      setFieldErrors(errors)
      setLoading(false)
      return
    }

    const supabase = createClient()
    const { error: updateError } = await supabase.auth.updateUser({
      password: result.data.password,
    })

    if (updateError) {
      setError(updateError.message)
      setLoading(false)
      return
    }

    toast.success("Password berhasil diubah!")
    router.push("/login?reset=success")
    router.refresh()
  }

  return (
    <div className="w-full">
      <div className="w-full max-w-sm mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight">Password Baru</h1>
          <p className="mt-2 text-sm text-ink-tertiary">
            Masukkan password baru untuk akun kamu
          </p>
        </div>

        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">Password Baru</Label>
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
              placeholder="Ulangi password baru"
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
            Simpan Password Baru
          </Button>
        </form>
      </div>
    </div>
  )
}
