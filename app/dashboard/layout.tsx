"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { AppHeader } from "@/components/app-header"
import { BottomNav } from "@/components/bottom-nav"
import { Skeleton } from "@/components/ui/skeleton"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  const isCompletingProfile = pathname === "/dashboard/complete-profile"

  useEffect(() => {
    if (!isLoading && user && !isCompletingProfile) {
      const hasCpf = user.cpf && user.cpf.trim().length > 0
      const hasTelefone = user.telefone && user.telefone.trim().length > 0
      if (!hasCpf || !hasTelefone) {
        router.replace("/dashboard/complete-profile")
      }
    }
  }, [isLoading, user, isCompletingProfile, router])

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Skeleton className="h-12 w-12 rounded-full bg-card" />
          <Skeleton className="h-4 w-32 bg-card" />
        </div>
      </div>
    )
  }

  if (!user) return null

  // Complete profile page has its own layout (no header/nav)
  if (isCompletingProfile) {
    return <>{children}</>
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <AppHeader />
      <main className="flex-1 pb-20 pt-14">
        {children}
      </main>
      <BottomNav />
    </div>
  )
}
