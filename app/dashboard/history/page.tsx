"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { useVehicles } from "@/hooks/use-vehicles"
import { MapView } from "@/components/map-view"
import { CalendarBlank, Path, Gauge, Timer, Car, MapPin, X } from "@phosphor-icons/react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import type { Vehicle, RouteHistory, RoutePoint } from "@/lib/types"

export default function HistoryPage() {
  const { vehicles, isLoading: vehiclesLoading } = useVehicles()
  const searchParams = useSearchParams()
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(null)
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"))
  const [clickedAddress, setClickedAddress] = useState<string | null>(null)
  const [routes, setRoutes] = useState<RouteHistory[]>([])
  const [points, setPoints] = useState<[number, number][]>([])
  const [selectedRoute, setSelectedRoute] = useState<RouteHistory | null>(null)
  const [loading, setLoading] = useState(false)

  // Handle URL params from alert detail
  useEffect(() => {
    const vehicleParam = searchParams.get("vehicle")
    const dateParam = searchParams.get("date")
    if (vehicleParam) setSelectedVehicleId(Number(vehicleParam))
    if (dateParam) setSelectedDate(dateParam)
  }, [searchParams])

  useEffect(() => {
    if (vehicles.length > 0 && !selectedVehicleId) {
      setSelectedVehicleId(vehicles[0].id)
    }
  }, [vehicles, selectedVehicleId])

  async function handleRouteClick(lat: number, lng: number) {
    setClickedAddress("Buscando endereco...")
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1&accept-language=pt-BR`,
        { headers: { "User-Agent": "GuardiaoVeicular/1.0" } }
      )
      const data = await res.json()
      const a = data.address || {}
      const road = a.road || a.pedestrian || a.footway || ""
      const number = a.house_number || ""
      const suburb = a.suburb || a.neighbourhood || ""
      const city = a.city || a.town || a.village || ""
      const postcode = a.postcode || ""
      const parts = [
        road && number ? `${road}, ${number}` : road,
        suburb, city,
        postcode ? `CEP ${postcode}` : "",
      ].filter(Boolean)
      setClickedAddress(parts.join(" - ") || data.display_name || "Endereco nao encontrado")
    } catch {
      setClickedAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`)
    }
    // Auto-hide after 6 seconds
    setTimeout(() => setClickedAddress(null), 6000)
  }

  useEffect(() => {
    if (!selectedVehicleId) return
    setLoading(true)
    fetch(`/api/history?vehicle_id=${selectedVehicleId}&date=${selectedDate}`)
      .then((r) => r.json())
      .then((data) => {
        setRoutes(data.routes || [])
        setSelectedRoute(null)
        setPoints([])
      })
      .finally(() => setLoading(false))
  }, [selectedVehicleId, selectedDate])

  async function handleSelectRoute(route: RouteHistory) {
    setSelectedRoute(route)
    const res = await fetch(`/api/history/${route.id}/points`)
    const data = await res.json()
    const routePoints = (data.points || []).map((p: RoutePoint) => [p.latitude, p.longitude] as [number, number])
    setPoints(routePoints)
  }

  function formatDuration(start: string, end: string | null) {
    if (!end) return "--"
    const diff = new Date(end).getTime() - new Date(start).getTime()
    const mins = Math.floor(diff / 60000)
    const hours = Math.floor(mins / 60)
    const remainMins = mins % 60
    if (hours > 0) return `${hours}h ${remainMins}min`
    return `${remainMins}min`
  }

  if (vehiclesLoading) {
    return (
      <div className="flex h-[calc(100dvh-8.5rem)] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  if (vehicles.length === 0) {
    return (
      <div className="flex h-[calc(100dvh-8.5rem)] flex-col items-center justify-center gap-3 px-6 text-center">
        <Car size={48} className="text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Cadastre um veiculo para ver o historico.</p>
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100dvh-8.5rem)] flex-col">
      {/* Controls */}
      <div className="space-y-3 border-b border-border bg-card/50 p-4">
        {/* Vehicle selector */}
        <div className="flex gap-2 overflow-x-auto">
          {vehicles.map((v: Vehicle) => (
            <button
              key={v.id}
              onClick={() => setSelectedVehicleId(v.id)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                v.id === selectedVehicleId
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {v.nickname}
            </button>
          ))}
        </div>

        {/* Date picker */}
        <div className="flex items-center gap-2">
          <CalendarBlank size={18} className="text-primary" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-lg border border-border bg-secondary px-3 py-1.5 text-sm text-foreground"
          />
        </div>
      </div>

      {/* Map */}
      <div className="relative flex-1">
        <MapView
          vehicles={[]}
          selectedVehicleId={null}
          routePoints={points}
          onRouteClick={handleRouteClick}
          className="h-full w-full"
        />

        {/* Clicked address bar */}
        {clickedAddress && (
          <div
            className="absolute left-3 right-3 top-3 flex items-start gap-2 rounded-lg border border-border bg-card/95 p-3 backdrop-blur-md"
            style={{ zIndex: 1000 }}
          >
            <MapPin size={16} weight="fill" className="mt-0.5 shrink-0 text-primary" />
            <p className="flex-1 text-xs leading-snug text-foreground">{clickedAddress}</p>
            <button
              onClick={() => setClickedAddress(null)}
              className="shrink-0 text-muted-foreground hover:text-foreground"
              aria-label="Fechar"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/50">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        )}
      </div>

      {/* Route summary / list */}
      <div className="border-t border-border bg-card p-4">
        {selectedRoute ? (
          <div className="flex items-center justify-around text-center">
            <div>
              <div className="flex items-center justify-center gap-1 text-primary">
                <Path size={16} />
                <span className="text-lg font-bold">{selectedRoute.total_distance_km.toFixed(1)}</span>
              </div>
              <p className="text-xs text-muted-foreground">km percorridos</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1 text-primary">
                <Gauge size={16} />
                <span className="text-lg font-bold">{selectedRoute.max_speed.toFixed(0)}</span>
              </div>
              <p className="text-xs text-muted-foreground">km/h max</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1 text-primary">
                <Timer size={16} />
                <span className="text-lg font-bold">{formatDuration(selectedRoute.start_time, selectedRoute.end_time)}</span>
              </div>
              <p className="text-xs text-muted-foreground">duracao</p>
            </div>
          </div>
        ) : routes.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground">
            Nenhuma rota encontrada para {format(new Date(selectedDate + "T12:00:00"), "dd/MM/yyyy", { locale: ptBR })}.
          </p>
        ) : (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">{routes.length} rota(s) encontrada(s)</p>
            {routes.map((route) => (
              <button
                key={route.id}
                onClick={() => handleSelectRoute(route)}
                className="flex w-full items-center justify-between rounded-lg border border-border bg-secondary p-3 text-left transition-colors hover:border-primary"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {format(new Date(route.start_time), "HH:mm", { locale: ptBR })}
                    {route.end_time && ` - ${format(new Date(route.end_time), "HH:mm", { locale: ptBR })}`}
                  </p>
                  <p className="text-xs text-muted-foreground">{route.total_distance_km.toFixed(1)} km</p>
                </div>
                <span className="text-xs text-primary">{route.max_speed.toFixed(0)} km/h max</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
