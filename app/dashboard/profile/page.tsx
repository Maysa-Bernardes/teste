"use client"

import { useState, useRef } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useVehicles } from "@/hooks/use-vehicles"
import {
  UserCircle, SignOut, Car, ShieldCheck, Bell, CaretRight,
  Lock, Camera, PencilSimple, Trash, FloppyDisk, Envelope,
  User as UserIcon, Phone, IdentificationCard,
} from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { toast } from "sonner"

export default function ProfilePage() {
  const { user, logout, mutate: mutateAuth } = useAuth()
  const { vehicles } = useVehicles()

  const [editing, setEditing] = useState(false)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [telefone, setTelefone] = useState("")
  const [cpf, setCpf] = useState("")
  const [saving, setSaving] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!user) return null

  const armedCount = vehicles.filter((v: { alarm_status: string }) => v.alarm_status === "armed").length
  const onlineCount = vehicles.filter((v: { is_online: boolean }) => v.is_online).length

  function startEditing() {
    setName(user.name)
    setEmail(user.email)
    const rawTel = user.telefone || ""
    if (rawTel.length === 11) {
      setTelefone(`(${rawTel.slice(0,2)}) ${rawTel.slice(2,7)}-${rawTel.slice(7)}`)
    } else {
      setTelefone(rawTel)
    }
    const rawCpf = user.cpf || ""
    if (rawCpf.length === 11) {
      setCpf(`${rawCpf.slice(0,3)}.${rawCpf.slice(3,6)}.${rawCpf.slice(6,9)}-${rawCpf.slice(9)}`)
    } else {
      setCpf(rawCpf)
    }
    setEditing(true)
  }

  async function handleSaveProfile() {
    if (!name.trim() || !email.trim()) {
      toast.error("Preencha nome e email")
      return
    }
    setSaving(true)
    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), telefone, cpf }),
      })
      if (!res.ok) {
        const data = await res.json()
        toast.error(data.error || "Erro ao salvar")
        return
      }
      toast.success("Perfil atualizado!")
      setEditing(false)
      mutateAuth()
    } catch {
      toast.error("Erro de conexao")
    } finally {
      setSaving(false)
    }
  }

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Imagem deve ter no maximo 2MB")
      return
    }

    const formData = new FormData()
    formData.append("avatar", file)

    try {
      const res = await fetch("/api/user/avatar", {
        method: "POST",
        body: formData,
      })
      if (!res.ok) throw new Error()
      toast.success("Foto atualizada!")
      mutateAuth()
    } catch {
      toast.error("Erro ao enviar foto")
    }
  }

  async function handleDeleteAccount() {
    if (deleteConfirmText !== "EXCLUIR") {
      toast.error("Digite EXCLUIR para confirmar")
      return
    }
    setDeleting(true)
    try {
      const res = await fetch("/api/user/delete", { method: "DELETE" })
      if (!res.ok) throw new Error()
      toast.success("Conta excluida com sucesso")
      window.location.href = "/"
    } catch {
      toast.error("Erro ao excluir conta")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="px-4 py-4">
      {/* User card with edit */}
      <div className="mb-6 rounded-lg border border-border bg-card p-6">
        <div className="flex flex-col items-center gap-3">
          {/* Avatar */}
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-secondary">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-20 w-20 rounded-full object-cover"
                />
              ) : (
                <UserCircle size={48} weight="fill" className="text-primary" />
              )}
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground shadow-md transition-colors hover:bg-primary/90"
              aria-label="Alterar foto"
            >
              <Camera size={14} weight="bold" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>

          {/* Editable name and email */}
          {editing ? (
            <div className="w-full space-y-3 pt-2">
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <UserIcon size={12} />
                  Nome
                </Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="border-border bg-secondary text-foreground"
                  placeholder="Seu nome"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Envelope size={12} />
                  Email
                </Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="border-border bg-secondary text-foreground"
                  placeholder="seu@email.com"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <IdentificationCard size={12} />
                    CPF
                  </Label>
                  <Input
                    value={cpf}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, "").slice(0, 11)
                      const f = v.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
                      setCpf(f)
                    }}
                    className="border-border bg-secondary text-foreground"
                    placeholder="000.000.000-00"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Phone size={12} />
                    Telefone
                  </Label>
                  <Input
                    type="tel"
                    value={telefone}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, "").slice(0, 11)
                      const f = v.length > 6
                        ? `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`
                        : v.length > 2
                          ? `(${v.slice(0,2)}) ${v.slice(2)}`
                          : v
                      setTelefone(f)
                    }}
                    className="border-border bg-secondary text-foreground"
                    placeholder="(00) 00000-0000"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="flex-1 bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                  size="sm"
                >
                  <FloppyDisk size={16} className="mr-1.5" />
                  {saving ? "Salvando..." : "Salvar"}
                </Button>
                <Button
                  onClick={() => setEditing(false)}
                  variant="outline"
                  className="border-border text-sm"
                  size="sm"
                >
                  Cancelar
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="flex items-center justify-center gap-2">
                <h2 className="font-heading text-lg font-bold text-foreground">{user.name}</h2>
                <button
                  onClick={startEditing}
                  className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
                  aria-label="Editar perfil"
                >
                  <PencilSimple size={16} />
                </button>
              </div>
              <p className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                <Envelope size={14} />
                {user.email}
              </p>
              {(user.telefone || user.cpf) && (
                <div className="mt-1 flex items-center justify-center gap-3 text-xs text-muted-foreground">
                  {user.cpf && (
                    <span className="flex items-center gap-1">
                      <IdentificationCard size={12} />
                      {user.cpf.length === 11
                        ? `${user.cpf.slice(0,3)}.${user.cpf.slice(3,6)}.${user.cpf.slice(6,9)}-${user.cpf.slice(9)}`
                        : user.cpf}
                    </span>
                  )}
                  {user.telefone && (
                    <span className="flex items-center gap-1">
                      <Phone size={12} />
                      {user.telefone.length === 11
                        ? `(${user.telefone.slice(0,2)}) ${user.telefone.slice(2,7)}-${user.telefone.slice(7)}`
                        : user.telefone}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-3 gap-3">
        <div className="flex flex-col items-center rounded-lg border border-border bg-card p-3">
          <Car size={20} className="text-primary" />
          <span className="mt-1 text-lg font-bold text-foreground">{vehicles.length}</span>
          <span className="text-[10px] text-muted-foreground">Veiculos</span>
        </div>
        <div className="flex flex-col items-center rounded-lg border border-border bg-card p-3">
          <ShieldCheck size={20} className="text-green-500" />
          <span className="mt-1 text-lg font-bold text-foreground">{armedCount}</span>
          <span className="text-[10px] text-muted-foreground">Armados</span>
        </div>
        <div className="flex flex-col items-center rounded-lg border border-border bg-card p-3">
          <Bell size={20} className="text-primary" />
          <span className="mt-1 text-lg font-bold text-foreground">{onlineCount}</span>
          <span className="text-[10px] text-muted-foreground">Online</span>
        </div>
      </div>

      {/* Menu items */}
      <div className="space-y-1">
        <Link
          href="/dashboard/profile/notifications"
          className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-sm text-foreground transition-colors hover:bg-card"
        >
          <span className="flex items-center gap-3">
            <Bell size={20} className="text-muted-foreground" />
            Notificacoes
          </span>
          <CaretRight size={16} className="text-muted-foreground" />
        </Link>
        <Link
          href="/dashboard/profile/security"
          className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-sm text-foreground transition-colors hover:bg-card"
        >
          <span className="flex items-center gap-3">
            <Lock size={20} className="text-muted-foreground" />
            Seguranca
          </span>
          <CaretRight size={16} className="text-muted-foreground" />
        </Link>
      </div>

      {/* Logout */}
      <div className="mt-8">
        <Button
          onClick={logout}
          variant="outline"
          className="w-full border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <SignOut size={18} className="mr-2" />
          Sair da Conta
        </Button>
      </div>

      {/* Delete account */}
      <div className="mt-4">
        {!showDeleteConfirm ? (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="flex w-full items-center justify-center gap-2 py-3 text-xs text-muted-foreground transition-colors hover:text-destructive"
          >
            <Trash size={14} />
            Excluir minha conta
          </button>
        ) : (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
            <p className="mb-2 text-center text-sm font-medium text-destructive">
              Tem certeza? Esta acao e irreversivel.
            </p>
            <p className="mb-3 text-center text-xs text-muted-foreground">
              Todos os seus veiculos, alertas e historicos serao excluidos permanentemente.
              {'Digite '}
              <strong className="text-foreground">EXCLUIR</strong>
              {' para confirmar.'}
            </p>
            <Input
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="Digite EXCLUIR"
              className="mb-3 border-destructive/30 bg-secondary text-center font-mono text-sm uppercase text-foreground"
            />
            <div className="flex gap-2">
              <Button
                onClick={handleDeleteAccount}
                disabled={deleting || deleteConfirmText !== "EXCLUIR"}
                className="flex-1 bg-destructive text-sm font-semibold text-destructive-foreground hover:bg-destructive/90"
                size="sm"
              >
                {deleting ? "Excluindo..." : "Confirmar Exclusao"}
              </Button>
              <Button
                onClick={() => { setShowDeleteConfirm(false); setDeleteConfirmText("") }}
                variant="outline"
                className="border-border text-sm"
                size="sm"
              >
                Cancelar
              </Button>
            </div>
          </div>
        )}
      </div>

      <p className="mt-6 text-center text-[10px] text-muted-foreground">
        Guardiao Veicular v1.0.0
      </p>
    </div>
  )
}
