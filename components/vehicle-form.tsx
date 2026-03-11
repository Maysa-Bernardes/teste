"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import { X, Car, Motorcycle } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Vehicle } from "@/lib/types"

interface VehicleFormProps {
  vehicle?: Vehicle | null
  open: boolean
  onClose: () => void
  onSaved: () => void
}

const initialForm = {
  nickname: "",
  plate: "",
  brand: "",
  model: "",
  color: "",
  year: "",
  vehicle_type: "car" as "car" | "motorcycle",
  hardware_id: "",
}

export function VehicleForm({ vehicle, open, onClose, onSaved }: VehicleFormProps) {
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (vehicle) {
      setForm({
        nickname: vehicle.nickname,
        plate: vehicle.plate,
        brand: vehicle.brand,
        model: vehicle.model,
        color: vehicle.color || "",
        year: vehicle.year?.toString() || "",
        vehicle_type: vehicle.vehicle_type,
        hardware_id: vehicle.hardware_id,
      })
    } else {
      setForm(initialForm)
    }
  }, [vehicle, open])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const url = vehicle ? `/api/vehicles/${vehicle.id}` : "/api/vehicles"
      const method = vehicle ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          year: form.year ? parseInt(form.year) : null,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Erro ao salvar veiculo")
        return
      }

      toast.success(vehicle ? "Veiculo atualizado" : "Veiculo cadastrado")
      onSaved()
      onClose()
    } catch {
      toast.error("Erro de conexao")
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-t-2xl border-t border-border bg-card p-6 sm:rounded-2xl sm:border"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            {vehicle ? "Editar Veiculo" : "Novo Veiculo"}
          </h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground" aria-label="Fechar">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-muted-foreground text-xs">Tipo</Label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, vehicle_type: "car" })}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-medium transition-colors ${
                  form.vehicle_type === "car"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-secondary text-muted-foreground"
                }`}
              >
                <Car size={18} /> Carro
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, vehicle_type: "motorcycle" })}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-medium transition-colors ${
                  form.vehicle_type === "motorcycle"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-secondary text-muted-foreground"
                }`}
              >
                <Motorcycle size={18} /> Moto
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-muted-foreground text-xs">Apelido</Label>
              <Input
                value={form.nickname}
                onChange={(e) => setForm({ ...form, nickname: e.target.value })}
                placeholder="Meu carro"
                className="border-border bg-secondary text-foreground"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-muted-foreground text-xs">Placa</Label>
              <Input
                value={form.plate}
                onChange={(e) => setForm({ ...form, plate: e.target.value.toUpperCase() })}
                placeholder="ABC-1234"
                className="border-border bg-secondary text-foreground"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-muted-foreground text-xs">Marca</Label>
              <Input
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                placeholder="Chevrolet"
                className="border-border bg-secondary text-foreground"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-muted-foreground text-xs">Modelo</Label>
              <Input
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                placeholder="Onix"
                className="border-border bg-secondary text-foreground"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-muted-foreground text-xs">Cor</Label>
              <Input
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                placeholder="Prata"
                className="border-border bg-secondary text-foreground"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-muted-foreground text-xs">Ano</Label>
              <Input
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                placeholder="2024"
                type="number"
                className="border-border bg-secondary text-foreground"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-muted-foreground text-xs">ID do Hardware (MAC Address)</Label>
            <Input
              value={form.hardware_id}
              onChange={(e) => setForm({ ...form, hardware_id: e.target.value })}
              placeholder="AA:BB:CC:DD:EE:FF"
              className="border-border bg-secondary text-foreground font-mono"
              required
              disabled={!!vehicle}
            />
            {vehicle && (
              <p className="text-[10px] text-muted-foreground">O ID do hardware nao pode ser alterado.</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
          >
            {loading ? "Salvando..." : vehicle ? "Atualizar" : "Cadastrar"}
          </Button>
        </form>
      </div>
    </div>
  )
}
