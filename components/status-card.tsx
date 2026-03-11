"use client"

import { useState, useEffect } from "react"
import { MapPin, Gauge, Engine, Car } from "@phosphor-icons/react"
import { AlarmButton } from "./alarm-button"
import type { Vehicle, Telemetry } from "@/lib/types"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"

interface StatusCardProps {
  vehicle: Vehicle
  telemetry: Telemetry | null
  onAlarmChange: () => void
}

export function StatusCard({ vehicle, telemetry, onAlarmChange }: StatusCardProps) {
  const [address, setAddress] = useState<string>("Buscando endereco...")

  const parsed = telemetry
    ? typeof telemetry === "string"
      ? JSON.parse(telemetry)
      : telemetry
    : null

  const speed = parsed?.speed ?? 0
  const ignition = parsed?.ignition ?? false
  const lat = parsed?.latitude ? Number(parsed.latitude) : null
  const lng = parsed?.longitude ? Number(parsed.longitude) : null
  const lastUpdate = parsed?.recorded_at
    ? formatDistanceToNow(new Date(parsed.recorded_at), { addSuffix: true, locale: ptBR })
    : "Sem dados"

  useEffect(() => {
    if (!lat || !lng) {
      setAddress("Localizacao indisponivel")
      return
    }

    let cancelled = false
    async function reverseGeocode() {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1&accept-language=pt-BR`,
          { headers: { "User-Agent": "GuardiaoVeicular/1.0" } }
        )
        if (!res.ok) throw new Error("Geocode failed")
        const data = await res.json()
        if (cancelled) return

        const a = data.address || {}
        const road = a.road || a.pedestrian || a.footway || ""
        const number = a.house_number || ""
        const suburb = a.suburb || a.neighbourhood || ""
        const city = a.city || a.town || a.village || ""
        const postcode = a.postcode || ""

        const parts = [
          road && number ? `${road}, ${number}` : road,
          suburb,
          city,
          postcode ? `CEP ${postcode}` : "",
        ].filter(Boolean)

        setAddress(parts.join(" - ") || data.display_name || "Endereco nao encontrado")
      } catch {
        if (!cancelled) {
          setAddress(`${lat!.toFixed(5)}, ${lng!.toFixed(5)}`)
        }
      }
    }

    reverseGeocode()
    return () => { cancelled = true }
  }, [lat, lng])

  return (
    <div className="rounded-t-2xl border-t border-border bg-card/95 p-4 backdrop-blur-md">
      {/* Vehicle name + plate */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Car size={18} weight="fill" className="text-primary" />
          <span className="font-heading text-sm font-semibold text-foreground">
            {vehicle.nickname}
          </span>
        </div>
        <span className="rounded bg-muted px-2 py-0.5 font-mono text-xs font-bold tracking-wider text-foreground">
          {vehicle.plate}
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1 space-y-2">
          <div className="flex items-start gap-2">
            <MapPin size={16} weight="fill" className="mt-0.5 shrink-0 text-primary" />
            <span className="text-xs leading-snug text-foreground">{address}</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Gauge size={14} />
              {speed.toFixed(0)} km/h
            </span>
            <span className="flex items-center gap-1">
              <Engine size={14} />
              {ignition ? "Ligado" : "Desligado"}
            </span>
          </div>
          <p className="text-[10px] text-muted-foreground">{lastUpdate}</p>
        </div>
        <AlarmButton
          vehicleId={vehicle.id}
          status={vehicle.alarm_status}
          onStatusChange={onAlarmChange}
        />
      </div>
    </div>
  )
}
