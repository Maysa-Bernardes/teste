"use client"

import { useState } from "react"
import { useVehicles } from "@/hooks/use-vehicles"
import { VehicleForm } from "@/components/vehicle-form"
import { Car, Motorcycle, PencilSimple, Trash, Plus, WifiHigh, WifiSlash } from "@phosphor-icons/react"
import { toast } from "sonner"
import type { Vehicle } from "@/lib/types"

export default function GaragePage() {
  const { vehicles, isLoading, mutate } = useVehicles()
  const [formOpen, setFormOpen] = useState(false)
  const [editVehicle, setEditVehicle] = useState<Vehicle | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  async function handleDelete(id: number) {
    if (!confirm("Tem certeza que deseja remover este veiculo?")) return
    setDeletingId(id)
    try {
      const res = await fetch(`/api/vehicles/${id}`, { method: "DELETE" })
      if (!res.ok) {
        toast.error("Erro ao remover veiculo")
        return
      }
      toast.success("Veiculo removido")
      mutate()
    } catch {
      toast.error("Erro de conexao")
    } finally {
      setDeletingId(null)
    }
  }

  function handleEdit(vehicle: Vehicle) {
    setEditVehicle(vehicle)
    setFormOpen(true)
  }

  function handleNew() {
    setEditVehicle(null)
    setFormOpen(true)
  }

  return (
    <div className="px-4 py-4">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-heading text-xl font-bold text-foreground">Garagem</h1>
        <span className="text-sm text-muted-foreground">{vehicles.length} veiculo(s)</span>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-lg bg-card" />
          ))}
        </div>
      ) : vehicles.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
          <Car size={48} className="text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Nenhum veiculo cadastrado</p>
        </div>
      ) : (
        <div className="space-y-3">
          {vehicles.map((v: Vehicle) => {
            const Icon = v.vehicle_type === "motorcycle" ? Motorcycle : Car
            return (
              <div
                key={v.id}
                className="flex items-center gap-4 rounded-lg border border-border bg-card p-4"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-secondary">
                  <Icon size={28} weight="fill" className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground truncate">{v.nickname}</h3>
                    {v.is_online ? (
                      <WifiHigh size={14} className="shrink-0 text-green-500" />
                    ) : (
                      <WifiSlash size={14} className="shrink-0 text-muted-foreground" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{v.brand} {v.model} - {v.plate}</p>
                  <p className="text-xs text-muted-foreground font-mono">{v.hardware_id}</p>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => handleEdit(v)}
                    className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    aria-label={`Editar ${v.nickname}`}
                  >
                    <PencilSimple size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(v.id)}
                    disabled={deletingId === v.id}
                    className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    aria-label={`Remover ${v.nickname}`}
                  >
                    <Trash size={18} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* FAB */}
      <button
        onClick={handleNew}
        className="fixed bottom-24 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 glow-cyan"
        aria-label="Adicionar veiculo"
      >
        <Plus size={24} weight="bold" />
      </button>

      <VehicleForm
        vehicle={editVehicle}
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={() => mutate()}
      />
    </div>
  )
}
