"use client"

import * as React from "react"
import { OrganizationSwitcher as ClerkOrgSwitcher } from "@clerk/nextjs"
import { useOrganization } from "@clerk/nextjs"

export function OrganizationSwitcher() {
  // Use Clerk's organization directly to avoid Convex dependency
  // This allows the component to work before Convex is initialized
  const { organization } = useOrganization()

  return (
    <div className="flex items-center gap-2">
      <ClerkOrgSwitcher
        appearance={{
          elements: {
            organizationSwitcherTrigger: "h-9 px-3 text-sm",
          },
        }}
      />
      {organization && (
        <span className="hidden text-sm text-muted-foreground sm:inline">
          {organization.name}
        </span>
      )}
    </div>
  )
}

