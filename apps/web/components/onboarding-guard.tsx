"use client"

import * as React from "react"
import { useRouter, usePathname } from "next/navigation"
import { useUser } from "@/hooks/use-user"

export function OnboardingGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { convexUser, clerkUser } = useUser()

  React.useEffect(() => {
    // Skip check for public routes or if not authenticated
    if (
      pathname?.startsWith("/sign-in") ||
      pathname?.startsWith("/sign-up") ||
      pathname?.startsWith("/onboarding") ||
      pathname === "/" ||
      !clerkUser
    ) {
      return
    }

    // Redirect to onboarding if user exists but hasn't completed onboarding
    if (convexUser && convexUser.onboardingCompleted === false) {
      router.push("/onboarding")
    }
  }, [convexUser, clerkUser, pathname, router])

  return <>{children}</>
}

