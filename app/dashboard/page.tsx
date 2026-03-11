"use client"

import { useState, useCallback, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { useVehicles } from "@/hooks/use-vehicles"
import { MapView } from "@/components/map-view"
import { VehicleSelector } from "@/components/vehicle-selector"
import { StatusCard } from "@/components/status-card"
import { Car, Plus } from "@phosphor-icons/react"
import Link from "next/link"

export default function DashboardPage() {
  const { vehicles, isLoading, mutate } = useVehicles()
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const searchParams = useSearchParams()

  // Auto-select vehicle from URL query (e.g., from alert detail)
  useEffect(() => {
    const vehicleParam = searchParams.get("vehicle")
    if (vehicleParam) {
      setSelectedId(Number(vehicleParam))
    }
  }, [searchParams])

  const selected = vehicles.find((v: { id: number }) => v.id === selectedId) ?? vehicles[0] ?? null

  const handleMarkerClick = useCallback((id: number) => {
    setSelectedId(id)
  }, [])

  if (isLoading) {
    return (
      <div className="flex h-[calc(100dvh-8.5rem)] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  if (vehicles.length === 0) {
    return (
      <div className="flex h-[calc(100dvh-8.5rem)] flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-card">
          <Car size={40} className="text-muted-foreground" />
        </div>
        <h2 className="font-heading text-lg font-semibold text-foreground">Nenhum veiculo cadastrado</h2>
        <p className="text-sm text-muted-foreground">
          Adicione seu primeiro veiculo na Garagem para comecar a monitorar.
        </p>
        <Link
          href="/dashboard/garage"
          className="flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus size={18} weight="bold" />
          Adicionar Veiculo
        </Link>
      </div>
    )
  }

  return (
    <div className="relative flex h-[calc(100dvh-8.5rem)] flex-col">
      {/* Vehicle selector */}
      <div className="absolute left-0 right-0 top-0" style={{ zIndex: 1000 }}>
        <VehicleSelector
          vehicles={vehicles}
          selectedId={selected?.id ?? null}
          onSelect={setSelectedId}
        />
      </div>

      {/* Map */}
      <MapView
        vehicles={vehicles}
        selectedVehicleId={selected?.id ?? null}
        onMarkerClick={handleMarkerClick}
        className="flex-1"
      />

      {/* Status card */}
      {selected && (
        <div className="absolute bottom-0 left-0 right-0" style={{ zIndex: 1000 }}>
          <StatusCard
            vehicle={selected}
            telemetry={selected.last_telemetry ?? null}
            onAlarmChange={() => mutate()}
          />
        </div>
      )}
    </div>
  )
}
