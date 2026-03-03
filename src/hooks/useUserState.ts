"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { UserState } from "@/types/database"

interface UseUserStateReturn {
  userState: UserState | null
  loading: boolean
  error: Error | null
  refetch: () => Promise<void>
}

export function useUserState(userId: string | undefined): UseUserStateReturn {
  const [userState, setUserState] = useState<UserState | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const supabase = createClient()

  const fetchUserState = async () => {
    if (!userId) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const { data, error: queryError } = await supabase
        .from("user_state")
        .select("*")
        .eq("user_id", userId)
        .single()

      if (queryError) throw queryError
      setUserState(data)
    } catch (err) {
      setError(
        err instanceof Error ? err : new Error("Failed to fetch user state"),
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUserState()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId])

  return { userState, loading, error, refetch: fetchUserState }
}
