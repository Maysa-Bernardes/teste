"use client"

import { Car, Motorcycle } from "@phosphor-icons/react"
import type { Vehicle } from "@/lib/types"

interface VehicleSelectorProps {
  vehicles: Vehicle[]
  selectedId: number | null
  onSelect: (id: number) => void
}

export function VehicleSelector({ vehicles, selectedId, onSelect }: VehicleSelectorProps) {
  if (vehicles.length === 0) return null

  return (
    <div className="flex gap-2 overflow-x-auto px-4 py-2 scrollbar-none">
      {vehicles.map((v) => {
        const isActive = v.id === selectedId
        const Icon = v.vehicle_type === "motorcycle" ? Motorcycle : Car
        return (
          <button
            key={v.id}
            onClick={() => onSelect(v.id)}
            className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${
              isActive
                ? "bg-primary text-primary-foreground glow-cyan"
                : "bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
            aria-pressed={isActive}
          >
            <Icon size={18} weight={isActive ? "fill" : "regular"} />
            <span>{v.nickname}</span>
            <span
              className={`h-2 w-2 rounded-full ${v.is_online ? "bg-green-500" : "bg-muted-foreground"}`}
              aria-label={v.is_online ? "Online" : "Offline"}
            />
          </button>
        )
      })}
    </div>
  )
}
