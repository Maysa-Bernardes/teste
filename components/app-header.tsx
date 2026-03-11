"use client"

import Link from "next/link"
import { Bell, BellRinging } from "@phosphor-icons/react"
import { useAlerts } from "@/hooks/use-alerts"

export function AppHeader() {
  const { unreadCount } = useAlerts()

  return (
    <header className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between border-b border-border bg-card/95 px-4 py-3 backdrop-blur-md">
      <Link href="/dashboard" className="flex items-center gap-1.5">
        <span className="font-heading text-lg font-bold tracking-tight text-foreground">
          GUARDIAO
        </span>
        <span className="font-heading text-[10px] font-semibold tracking-widest text-primary">
          VEICULAR
        </span>
      </Link>

      <Link
        href="/dashboard/alerts"
        className="relative p-1 text-muted-foreground transition-colors hover:text-foreground"
        aria-label={`Notificacoes${unreadCount > 0 ? `, ${unreadCount} nao lidas` : ""}`}
      >
        {unreadCount > 0 ? (
          <BellRinging size={24} weight="fill" className="text-primary glow-cyan" />
        ) : (
          <Bell size={24} weight="regular" />
        )}
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </Link>
    </header>
  )
}
