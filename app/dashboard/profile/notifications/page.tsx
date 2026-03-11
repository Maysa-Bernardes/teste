"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import {
  ArrowLeft, TelegramLogo, WhatsappLogo, DeviceMobile,
  FloppyDisk, Bell, Info,
} from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then(r => r.json())

function Toggle({ enabled, onChange, activeColor = "bg-primary" }: {
  enabled: boolean
  onChange: () => void
  activeColor?: string
}) {
  return (
    <button
      onClick={onChange}
      className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${enabled ? activeColor : "bg-muted"}`}
      role="switch"
      aria-checked={enabled}
    >
      <div className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${enabled ? "translate-x-5" : "translate-x-0"}`} />
    </button>
  )
}

export default function NotificationsPage() {
  const { user } = useAuth()
  const router = useRouter()

  const { data: notifData, mutate } = useSWR(
    user ? "/api/user/notifications" : null,
    fetcher
  )

  const [form, setForm] = useState({
    telegram_chat_id: "",
    whatsapp_number: "",
    notify_telegram: false,
    notify_whatsapp: false,
    notify_push: true,
  })
  const [saving, setSaving] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (notifData?.settings && !loaded) {
      setForm({
        telegram_chat_id: notifData.settings.telegram_chat_id || "",
        whatsapp_number: notifData.settings.whatsapp_number || "",
        notify_telegram: notifData.settings.notify_telegram || false,
        notify_whatsapp: notifData.settings.notify_whatsapp || false,
        notify_push: notifData.settings.notify_push ?? true,
      })
      setLoaded(true)
    }
  }, [notifData, loaded])

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch("/api/user/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error()
      toast.success("Configuracoes de notificacao salvas!")
      mutate()
    } catch {
      toast.error("Erro ao salvar configuracoes")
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
        <h1 className="font-heading text-lg font-bold text-foreground">Notificacoes</h1>
      </div>

      {/* Info card */}
      <div className="mb-5 flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-3">
        <Info size={20} className="mt-0.5 shrink-0 text-primary" />
        <p className="text-xs leading-relaxed text-muted-foreground">
          Configure como deseja receber alertas do seu veiculo. Voce pode ativar mais de um canal simultaneamente.
        </p>
      </div>

      <div className="space-y-4">
        {/* Push */}
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <DeviceMobile size={22} className="text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Push no App</p>
                <p className="text-xs text-muted-foreground">Notificacoes direto no celular</p>
              </div>
            </div>
            <Toggle
              enabled={form.notify_push}
              onChange={() => setForm(f => ({ ...f, notify_push: !f.notify_push }))}
            />
          </div>
        </div>

        {/* Telegram */}
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                <TelegramLogo size={22} className="text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Telegram</p>
                <p className="text-xs text-muted-foreground">Receba alertas via bot</p>
              </div>
            </div>
            <Toggle
              enabled={form.notify_telegram}
              onChange={() => setForm(f => ({ ...f, notify_telegram: !f.notify_telegram }))}
              activeColor="bg-blue-500"
            />
          </div>
          {form.notify_telegram && (
            <div className="mt-4 space-y-2 border-t border-border pt-4">
              <Label className="text-xs text-muted-foreground">Chat ID do Telegram</Label>
              <Input
                placeholder="Ex: 123456789"
                value={form.telegram_chat_id}
                onChange={(e) => setForm(f => ({ ...f, telegram_chat_id: e.target.value }))}
                className="border-border bg-secondary text-foreground placeholder:text-muted-foreground"
              />
              <p className="text-[10px] leading-relaxed text-muted-foreground">
                Envie <span className="font-mono font-medium text-blue-400">/start</span> para{" "}
                <span className="font-medium text-blue-400">@GuardiaoVeicularBot</span> no Telegram e copie o Chat ID recebido.
              </p>
            </div>
          )}
        </div>

        {/* WhatsApp */}
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                <WhatsappLogo size={22} className="text-green-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">WhatsApp</p>
                <p className="text-xs text-muted-foreground">Receba alertas via WhatsApp</p>
              </div>
            </div>
            <Toggle
              enabled={form.notify_whatsapp}
              onChange={() => setForm(f => ({ ...f, notify_whatsapp: !f.notify_whatsapp }))}
              activeColor="bg-green-500"
            />
          </div>
          {form.notify_whatsapp && (
            <div className="mt-4 space-y-2 border-t border-border pt-4">
              <Label className="text-xs text-muted-foreground">Numero do WhatsApp</Label>
              <Input
                placeholder="Ex: +5511999999999"
                value={form.whatsapp_number}
                onChange={(e) => setForm(f => ({ ...f, whatsapp_number: e.target.value }))}
                className="border-border bg-secondary text-foreground placeholder:text-muted-foreground"
              />
              <p className="text-[10px] leading-relaxed text-muted-foreground">
                Insira o numero com codigo do pais. Ex:{" "}
                <span className="font-mono font-medium text-green-400">+5511999999999</span>
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Save button */}
      <Button
        onClick={handleSave}
        disabled={saving}
        className="mt-6 w-full bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
      >
        <FloppyDisk size={18} className="mr-2" />
        {saving ? "Salvando..." : "Salvar Configuracoes"}
      </Button>
    </div>
  )
}
