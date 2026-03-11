"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import {
  ArrowLeft, Eye, EyeSlash, ShieldCheck, Lock, FloppyDisk,
} from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

export default function SecurityPage() {
  const { user } = useAuth()
  const router = useRouter()

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })
  const [saving, setSaving] = useState(false)
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()

    if (form.newPassword.length < 6) {
      toast.error("A nova senha deve ter pelo menos 6 caracteres")
      return
    }
    if (form.newPassword !== form.confirmPassword) {
      toast.error("As senhas nao coincidem")
      return
    }

    setSaving(true)
    try {
      const res = await fetch("/api/user/change-password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Erro ao alterar senha")
        return
      }
      toast.success("Senha alterada com sucesso!")
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" })
    } catch {
      toast.error("Erro de conexao")
    } finally {
      setSaving(false)
    }
  }

  if (!user) return null

  return (
    <div className="px-4 py-4">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={() => router.push("/dashboard/profile")}
          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
          aria-label="Voltar"
        >
          <ArrowLeft size={22} />
        </button>
        <h1 className="font-heading text-lg font-bold text-foreground">Seguranca</h1>
      </div>

      {/* Shield icon */}
      <div className="mb-6 flex flex-col items-center gap-2">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <ShieldCheck size={36} className="text-primary" />
        </div>
        <p className="text-center text-xs text-muted-foreground">
          Mantenha sua conta segura alterando sua senha regularmente.
        </p>
      </div>

      {/* Change password form */}
      <form onSubmit={handleChangePassword} className="space-y-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <h3 className="mb-4 flex items-center gap-2 font-heading text-sm font-semibold text-foreground">
            <Lock size={16} className="text-primary" />
            Alterar Senha
          </h3>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Senha Atual</Label>
              <div className="relative">
                <Input
                  type={showCurrent ? "text" : "password"}
                  placeholder="Digite sua senha atual"
                  value={form.currentPassword}
                  onChange={(e) => setForm(f => ({ ...f, currentPassword: e.target.value }))}
                  required
                  className="border-border bg-secondary pr-10 text-foreground placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showCurrent ? <EyeSlash size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Nova Senha</Label>
              <div className="relative">
                <Input
                  type={showNew ? "text" : "password"}
                  placeholder="Minimo 6 caracteres"
                  value={form.newPassword}
                  onChange={(e) => setForm(f => ({ ...f, newPassword: e.target.value }))}
                  required
                  minLength={6}
                  className="border-border bg-secondary pr-10 text-foreground placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showNew ? <EyeSlash size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Confirmar Nova Senha</Label>
              <div className="relative">
                <Input
                  type={showConfirm ? "text" : "password"}
                  placeholder="Repita a nova senha"
                  value={form.confirmPassword}
                  onChange={(e) => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
                  required
                  minLength={6}
                  className="border-border bg-secondary pr-10 text-foreground placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showConfirm ? <EyeSlash size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>
        </div>

        <Button
          type="submit"
          disabled={saving}
          className="w-full bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <FloppyDisk size={18} className="mr-2" />
          {saving ? "Salvando..." : "Alterar Senha"}
        </Button>
      </form>
    </div>
  )
}
