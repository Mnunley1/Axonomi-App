"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Settings,
  Users,
  Building2,
  Key,
  CreditCard,
  Bell,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

const settingsNav = [
  {
    title: "General",
    href: "/settings/general",
    icon: Settings,
  },
  {
    title: "Organization",
    href: "/settings/organization",
    icon: Building2,
  },
  {
    title: "Team",
    href: "/settings/team",
    icon: Users,
  },
  {
    title: "API Keys",
    href: "/settings/api-keys",
    icon: Key,
  },
  {
    title: "Billing",
    href: "/settings/billing",
    icon: CreditCard,
  },
  {
    title: "Notifications",
    href: "/settings/notifications",
    icon: Bell,
  },
]

export function SettingsNav() {
  const pathname = usePathname()

  return (
    <aside className="lg:w-64">
      <nav className="space-y-1">
        {settingsNav.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + "/")
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.title}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}

