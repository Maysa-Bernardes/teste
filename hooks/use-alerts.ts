"use client"

import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function useAlerts() {
  const { data, error, isLoading, mutate } = useSWR("/api/alerts", fetcher, {
    refreshInterval: 15000,
  })

  const alerts = data?.alerts ?? []
  const unreadCount = alerts.filter((a: { is_read: boolean }) => !a.is_read).length

  return {
    alerts,
    unreadCount,
    isLoading,
    error,
    mutate,
  }
}
