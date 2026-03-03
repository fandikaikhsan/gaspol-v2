"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { UserSkillState } from "@/types/database"

interface UseSkillStateReturn {
  skillStates: UserSkillState[]
  loading: boolean
  error: Error | null
  refetch: () => Promise<void>
  getSkillState: (skillId: string) => UserSkillState | undefined
}

export function useSkillState(userId: string | undefined): UseSkillStateReturn {
  const [skillStates, setSkillStates] = useState<UserSkillState[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const supabase = createClient()

  const fetchSkillStates = async () => {
    if (!userId) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const { data, error: queryError } = await supabase
        .from("user_skill_state")
        .select("*")
        .eq("user_id", userId)

      if (queryError) throw queryError
      setSkillStates(data ?? [])
    } catch (err) {
      setError(
        err instanceof Error ? err : new Error("Failed to fetch skill states"),
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSkillStates()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId])

  const getSkillState = (skillId: string) =>
    skillStates.find((s) => s.taxonomy_node_id === skillId)

  return {
    skillStates,
    loading,
    error,
    refetch: fetchSkillStates,
    getSkillState,
  }
}
