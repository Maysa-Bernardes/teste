"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { Eye, EyeSlash, Car, WifiHigh } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ name: "", email: "", password: "", telefone: "", cpf: "" })
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const error = searchParams.get("error")
    if (error) {
      const messages: Record<string, string> = {
        google_auth_failed: "Autenticacao com Google falhou. Tente novamente.",
        google_not_configured: "Login com Google nao esta configurado no servidor.",
        google_token_failed: "Erro ao obter token do Google. Tente novamente.",
        google_userinfo_failed: "Erro ao obter dados do Google. Tente novamente.",
        google_auth_error: "Erro inesperado no login com Google.",
      }
      toast.error(messages[error] || "Erro na autenticacao")
    }
  }, [searchParams])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      if (mode === "forgot") {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: form.email }),
        })
        const data = await res.json()
        if (!res.ok) {
          toast.error(data.error || "Erro ao processar")
          setLoading(false)
          return
        }
        toast.success("Se o email existir, enviaremos um link de recuperacao.")
        setMode("login")
        setLoading(false)
        return
      }

      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register"
      const body = mode === "login"
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password, telefone: form.telefone, cpf: form.cpf }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Erro ao processar")
        return
      }

      window.location.href = "/dashboard"
    } catch {
      toast.error("Erro de conexao")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-6">
      <div className="mb-10 flex flex-col items-center gap-3">
        <div className="relative">
          <Car size={56} weight="fill" className="text-muted-foreground" />
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <WifiHigh size={40} weight="bold" className="text-primary glow-cyan rotate-180" />
          </div>
        </div>
        <div className="text-center">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            GUARDIAO
          </h1>
          <p className="font-heading text-sm font-semibold tracking-widest text-primary">
            VEICULAR
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        {mode === "forgot" && (
          <p className="text-center text-sm text-muted-foreground">
            Informe seu email cadastrado e enviaremos um link para redefinir sua senha.
          </p>
        )}

        {mode === "register" && (
          <div className="space-y-2">
            <Label htmlFor="name" className="text-muted-foreground">Nome completo</Label>
            <Input
              id="name"
              type="text"
              placeholder="Seu nome completo"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary"
              required
            />
          </div>
        )}
        {mode === "register" && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="cpf" className="text-muted-foreground">CPF</Label>
              <Input
                id="cpf"
                type="text"
                placeholder="000.000.000-00"
                value={form.cpf}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, "").slice(0, 11)
                  const formatted = v.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
                  setForm({ ...form, cpf: formatted })
                }}
                className="border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="telefone" className="text-muted-foreground">Telefone</Label>
              <Input
                id="telefone"
                type="tel"
                placeholder="(00) 00000-0000"
                value={form.telefone}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, "").slice(0, 11)
                  const formatted = v.length > 6
                    ? `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`
                    : v.length > 2
                      ? `(${v.slice(0,2)}) ${v.slice(2)}`
                      : v
                  setForm({ ...form, telefone: formatted })
                }}
                className="border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary"
              />
            </div>
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="email" className="text-muted-foreground">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="seu@email.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary"
            required
          />
        </div>
        {mode !== "forgot" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-muted-foreground">Senha</Label>
              {mode === "login" && (
                <button
                  type="button"
                  onClick={() => setMode("forgot")}
                  className="text-xs text-primary hover:underline"
                >
                  Esqueci minha senha
                </button>
              )}
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Sua senha"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="border-border bg-card pr-10 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary"
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              >
                {showPassword ? <EyeSlash size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
        )}

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
        >
          {loading
            ? "Carregando..."
            : mode === "login"
              ? "Entrar"
              : mode === "register"
                ? "Cadastrar"
                : "Enviar link de recuperacao"}
        </Button>

        {mode !== "forgot" && (
          <>
            <div className="relative flex items-center gap-3 py-1">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">ou</span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full gap-2 border-border bg-card text-foreground hover:bg-card/80"
              onClick={() => { window.location.href = "/api/auth/google" }}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
                  fill="#EA4335"
                />
              </svg>
              Entrar com Google
            </Button>
          </>
        )}

        <p className="text-center text-sm text-muted-foreground">
          {mode === "forgot" ? (
            <>
              {"Lembrou a senha? "}
              <button
                type="button"
                onClick={() => setMode("login")}
                className="text-primary hover:underline"
              >
                Voltar ao login
              </button>
            </>
          ) : mode === "login" ? (
            <>
              {"Ainda nao tem conta? "}
              <button
                type="button"
                onClick={() => setMode("register")}
                className="text-primary hover:underline"
              >
                Cadastre-se
              </button>
            </>
          ) : (
            <>
              {"Ja tem uma conta? "}
              <button
                type="button"
                onClick={() => setMode("login")}
                className="text-primary hover:underline"
              >
                Entrar
              </button>
            </>
          )}
        </p>
      </form>
    </main>
  )
}
