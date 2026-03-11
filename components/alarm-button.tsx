"use client"

import { useState } from "react"
import { LockKeyOpen, LockKey } from "@phosphor-icons/react"
import { toast } from "sonner"

interface AlarmButtonProps {
  vehicleId: number
  status: "armed" | "disarmed"
  onStatusChange: () => void
}

export function AlarmButton({ vehicleId, status, onStatusChange }: AlarmButtonProps) {
  const [loading, setLoading] = useState(false)
  const isArmed = status === "armed"

  async function toggleAlarm() {
    setLoading(true)
    try {
      const newStatus = isArmed ? "disarmed" : "armed"
      const res = await fetch(`/api/vehicles/${vehicleId}/alarm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!res.ok) {
        toast.error("Erro ao alterar alarme")
        return
      }

      toast.success(newStatus === "armed" ? "Alarme Armado" : "Alarme Desarmado")
      onStatusChange()
    } catch {
      toast.error("Erro de conexao")
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={toggleAlarm}
      disabled={loading}
      className={`flex h-16 w-16 items-center justify-center rounded-full border-2 transition-all ${
        isArmed
          ? "border-destructive bg-destructive/20 text-destructive animate-pulse-alarm hover:bg-destructive/30"
          : "border-primary bg-primary/10 text-primary animate-pulse-cyan hover:bg-primary/20"
      } ${loading ? "opacity-50" : ""}`}
      aria-label={isArmed ? "Desarmar alarme" : "Armar alarme"}
    >
      {isArmed ? (
        <LockKey size={28} weight="fill" />
      ) : (
        <LockKeyOpen size={28} weight="regular" />
      )}
    </button>
  )
}
