"use client"

import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function useVehicles() {
  const { data, error, isLoading, mutate } = useSWR("/api/vehicles", fetcher, {
    refreshInterval: 10000,
  })

  return {
    vehicles: data?.vehicles ?? [],
    isLoading,
    error,
    mutate,
  }
}
