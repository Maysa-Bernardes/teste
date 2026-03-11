"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { MapTrifold, Car, ClockCounterClockwise, UserCircle } from "@phosphor-icons/react"

const navItems = [
  { href: "/dashboard", label: "Monitorar", icon: MapTrifold },
  { href: "/dashboard/garage", label: "Garagem", icon: Car },
  { href: "/dashboard/history", label: "Historico", icon: ClockCounterClockwise },
  { href: "/dashboard/profile", label: "Perfil", icon: UserCircle },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-md safe-bottom" role="navigation" aria-label="Navegacao principal">
      <div className="mx-auto flex max-w-lg items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href))
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 text-xs transition-colors ${
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon size={24} weight={isActive ? "fill" : "regular"} className={isActive ? "glow-cyan" : ""} />
              <span className="font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
