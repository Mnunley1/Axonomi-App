"use client"

import { useOrganization, useOrganizationList } from "@clerk/nextjs"
import { api } from "@workspace/convex/_generated/api"
import type { Id } from "@workspace/convex/_generated/dataModel"
import { useConvexQuerySafe } from "./use-convex-query"

export function useCurrentOrganization() {
  const { organization } = useOrganization()
  const { organizationList } = useOrganizationList()

  // Get organization from Convex by Clerk org ID
  // useConvexQuerySafe handles placeholder functions gracefully
  const convexOrg = useConvexQuerySafe(
    api.queries.organizations.getByClerkOrgId,
    organization?.id ? { clerkOrgId: organization.id } : "skip"
  ) as any

  return {
    clerkOrg: organization,
    convexOrg: convexOrg ?? null,
    organizationList,
  }
}

export function useOrganizationId(): Id<"organizations"> | null {
  const { convexOrg } = useCurrentOrganization()
  return convexOrg?._id ?? null
}

