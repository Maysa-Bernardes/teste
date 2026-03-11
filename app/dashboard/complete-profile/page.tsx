"use client"

import { useState } from "react"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Car, WifiHigh, IdentificationCard, Phone, WarningCircle } from "@phosphor-icons/react"
import { toast, Toaster } from "sonner"

export default function CompleteProfilePage() {
  const { user, mutate } = useAuth(false)
  const [cpf, setCpf] = useState("")
  const [telefone, setTelefone] = useState("")
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const rawCpf = cpf.replace(/\D/g, "")
    const rawTel = telefone.replace(/\D/g, "")

    if (rawCpf.length !== 11) {
      toast.error("CPF deve ter 11 digitos")
      return
    }
    if (rawTel.length < 10 || rawTel.length > 11) {
      toast.error("Telefone deve ter 10 ou 11 digitos")
      return
    }

    setSaving(true)
    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: user?.name || "",
          email: user?.email || "",
          cpf,
          telefone,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Erro ao salvar")
        return
      }
      toast.success("Dados salvos com sucesso!")
      await mutate()
      window.location.href = "/dashboard"
    } catch {
      toast.error("Erro de conexao")
    } finally {
      setSaving(false)
    }
  }

  if (!user) return null

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-6">
      <Toaster position="top-center" theme="dark" />

      <div className="w-full max-w-sm space-y-8">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <Car size={48} weight="fill" className="text-muted-foreground" />
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <WifiHigh size={36} weight="bold" className="rotate-180 text-primary" />
            </div>
          </div>
          <div className="text-center">
            <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
              Complete seu cadastro
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Para continuar usando o Guardiao Veicular, precisamos de algumas informacoes adicionais.
            </p>
          </div>
        </div>

        {/* Alert */}
        <div className="flex items-start gap-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3">
          <WarningCircle size={20} weight="fill" className="mt-0.5 shrink-0 text-yellow-500" />
          <p className="text-xs leading-relaxed text-yellow-200/90">
            Estes dados sao obrigatorios para a seguranca da sua conta e de seus veiculos. Voce nao podera acessar o app sem preenche-los.
          </p>
        </div>

        {/* User info */}
        <div className="rounded-lg border border-border bg-card p-3">
          <p className="text-sm font-medium text-foreground">{user.name}</p>
          <p className="text-xs text-muted-foreground">{user.email}</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cpf" className="flex items-center gap-1.5 text-muted-foreground">
              <IdentificationCard size={14} />
              CPF
            </Label>
            <Input
              id="cpf"
              type="text"
              placeholder="000.000.000-00"
              value={cpf}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "").slice(0, 11)
                const f = v.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
                setCpf(f)
              }}
              className="border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="telefone" className="flex items-center gap-1.5 text-muted-foreground">
              <Phone size={14} />
              Telefone
            </Label>
            <Input
              id="telefone"
              type="tel"
              placeholder="(00) 00000-0000"
              value={telefone}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "").slice(0, 11)
                const f = v.length > 6
                  ? `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`
                  : v.length > 2
                    ? `(${v.slice(0, 2)}) ${v.slice(2)}`
                    : v
                setTelefone(f)
              }}
              className="border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary"
              required
            />
          </div>

          <Button
            type="submit"
            disabled={saving}
            className="w-full bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
          >
            {saving ? "Salvando..." : "Salvar e continuar"}
          </Button>
        </form>
      </div>
    </main>
  )
}
