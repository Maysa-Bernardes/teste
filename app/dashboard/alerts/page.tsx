"use client"

import { useState, useEffect } from "react"
import { useAlerts } from "@/hooks/use-alerts"
import { Warning, Siren, Bell, MapPin, X, Car, Clock, NavigationArrow } from "@phosphor-icons/react"
import { formatDistanceToNow, format } from "date-fns"
import { ptBR } from "date-fns/locale"
import type { Alert } from "@/lib/types"
import { useRouter } from "next/navigation"

const alertConfig: Record<string, { icon: typeof Warning; color: string; bgColor: string; label: string }> = {
  vibration: { icon: Warning, color: "text-yellow-500", bgColor: "bg-yellow-500/10", label: "Vibracao Suspeita" },
  intrusion: { icon: Siren, color: "text-destructive", bgColor: "bg-destructive/10", label: "Invasao Detectada" },
  speeding: { icon: Warning, color: "text-orange-500", bgColor: "bg-orange-500/10", label: "Excesso de Velocidade" },
  geofence: { icon: MapPin, color: "text-primary", bgColor: "bg-primary/10", label: "Saida de Cerca Virtual" },
}

export default function AlertsPage() {
  const { alerts, isLoading, mutate } = useAlerts()
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null)
  const [alertAddress, setAlertAddress] = useState<string>("")
  const router = useRouter()

  async function markAsRead(id: number) {
    await fetch(`/api/alerts/${id}/read`, { method: "POST" })
    mutate()
  }

  function handleAlertClick(alert: Alert) {
    if (!alert.is_read) markAsRead(alert.id)
    setSelectedAlert(alert)
    setAlertAddress("")
  }

  useEffect(() => {
    if (!selectedAlert?.latitude || !selectedAlert?.longitude) return
    let cancelled = false

    async function geocode() {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${selectedAlert!.latitude}&lon=${selectedAlert!.longitude}&addressdetails=1&accept-language=pt-BR`,
          { headers: { "User-Agent": "GuardiaoVeicular/1.0" } }
        )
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
          suburb, city,
          postcode ? `CEP ${postcode}` : "",
        ].filter(Boolean)
        setAlertAddress(parts.join(" - ") || data.display_name || "")
      } catch {
        if (!cancelled) setAlertAddress(`${selectedAlert!.latitude!.toFixed(5)}, ${selectedAlert!.longitude!.toFixed(5)}`)
      }
    }
    geocode()
    return () => { cancelled = true }
  }, [selectedAlert])

  function goToVehicleDashboard() {
    if (!selectedAlert) return
    router.push(`/dashboard?vehicle=${selectedAlert.vehicle_id}`)
    setSelectedAlert(null)
  }

  function goToVehicleHistory() {
    if (!selectedAlert) return
    const date = format(new Date(selectedAlert.created_at), "yyyy-MM-dd")
    router.push(`/dashboard/history?vehicle=${selectedAlert.vehicle_id}&date=${date}`)
    setSelectedAlert(null)
  }

  if (isLoading) {
    return (
      <div className="flex h-[calc(100dvh-8.5rem)] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="px-4 py-4">
      <h1 className="mb-4 font-heading text-xl font-bold text-foreground">Alertas</h1>

      {alerts.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
          <Bell size={48} className="text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Nenhum alerta registrado</p>
        </div>
      ) : (
        <div className="space-y-2">
          {alerts.map((alert: Alert) => {
            const config = alertConfig[alert.alert_type] || alertConfig.vibration
            const Icon = config.icon
            const timeAgo = formatDistanceToNow(new Date(alert.created_at), { addSuffix: true, locale: ptBR })

            return (
              <button
                key={alert.id}
                onClick={() => handleAlertClick(alert)}
                className={`flex w-full items-start gap-3 rounded-lg border p-4 text-left transition-colors ${
                  alert.is_read
                    ? "border-border bg-card"
                    : "border-primary/30 bg-primary/5"
                }`}
              >
                <div className={`mt-0.5 ${config.color}`}>
                  <Icon size={22} weight="fill" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-semibold ${config.color}`}>{config.label}</span>
                    {!alert.is_read && (
                      <span className="h-2 w-2 rounded-full bg-primary" />
                    )}
                  </div>
                  <p className="text-sm text-foreground">
                    {alert.vehicle_nickname} ({alert.vehicle_plate})
                  </p>
                  <p className="text-xs text-muted-foreground">{alert.message}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground">{timeAgo}</p>
                </div>
                {alert.latitude && alert.longitude && (
                  <MapPin size={16} className="mt-1 shrink-0 text-muted-foreground" />
                )}
              </button>
            )
          })}
        </div>
      )}

      {/* Alert Detail Modal */}
      {selectedAlert && (() => {
        const config = alertConfig[selectedAlert.alert_type] || alertConfig.vibration
        const Icon = config.icon
        return (
          <div className="fixed inset-0 flex items-end justify-center" style={{ zIndex: 9999 }}>
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedAlert(null)} />
            <div className="relative w-full max-w-lg animate-in slide-in-from-bottom rounded-t-2xl border-t border-border bg-card p-5" style={{ maxHeight: "85dvh", overflowY: "auto" }}>
              {/* Close button */}
              <button
                onClick={() => setSelectedAlert(null)}
                className="absolute right-4 top-4 rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
                aria-label="Fechar"
              >
                <X size={20} />
              </button>

              {/* Alert type header */}
              <div className="mb-4 flex items-center gap-3">
                <div className={`flex h-12 w-12 items-center justify-center rounded-full ${config.bgColor}`}>
                  <Icon size={28} weight="fill" className={config.color} />
                </div>
                <div>
                  <h2 className={`font-heading text-lg font-bold ${config.color}`}>{config.label}</h2>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock size={12} />
                    {format(new Date(selectedAlert.created_at), "dd/MM/yyyy 'as' HH:mm", { locale: ptBR })}
                  </p>
                </div>
              </div>

              {/* Message */}
              <div className="mb-4 rounded-lg border border-border bg-secondary p-3">
                <p className="text-sm text-foreground">{selectedAlert.message}</p>
              </div>

              {/* Vehicle info */}
              <div className="mb-4 flex items-center gap-3 rounded-lg border border-border bg-secondary p-3">
                <Car size={24} weight="fill" className="text-primary" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">{selectedAlert.vehicle_nickname}</p>
                  <p className="font-mono text-xs text-muted-foreground">{selectedAlert.vehicle_plate}</p>
                </div>
              </div>

              {/* Location */}
              {selectedAlert.latitude && selectedAlert.longitude && (
                <div className="mb-4 flex items-start gap-3 rounded-lg border border-border bg-secondary p-3">
                  <MapPin size={20} weight="fill" className="mt-0.5 shrink-0 text-primary" />
                  <div className="flex-1">
                    <p className="text-xs font-medium text-muted-foreground">Local do alerta</p>
                    <p className="text-sm leading-snug text-foreground">
                      {alertAddress || "Buscando endereco..."}
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      {Number(selectedAlert.latitude).toFixed(5)}, {Number(selectedAlert.longitude).toFixed(5)}
                    </p>
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex gap-2">
                <button
                  onClick={goToVehicleDashboard}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  <NavigationArrow size={16} />
                  Ver no Mapa
                </button>
                <button
                  onClick={goToVehicleHistory}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-secondary px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-secondary/80"
                >
                  <Clock size={16} />
                  Ver Historico
                </button>
              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
