"use client"

import useSWR from "swr"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function useAuth(redirectIfUnauthenticated = true) {
  const { data, error, isLoading, mutate } = useSWR("/api/auth/me", fetcher)
  const router = useRouter()

  const user = data?.user ?? null

  useEffect(() => {
    if (!isLoading && !user && redirectIfUnauthenticated) {
      router.push("/")
    }
  }, [isLoading, user, redirectIfUnauthenticated, router])

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" })
    mutate(null)
    router.push("/")
  }

  return { user, isLoading, error, logout, mutate }
}
