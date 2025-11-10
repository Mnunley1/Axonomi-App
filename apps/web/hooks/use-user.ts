"use client"

import { useUser as useClerkUser } from "@clerk/nextjs"
import { api } from "@workspace/convex/_generated/api"
import type { Id } from "@workspace/convex/_generated/dataModel"
import { useConvexQuerySafe } from "./use-convex-query"

export function useUser() {
  const { user: clerkUser } = useClerkUser()

  // Get user from Convex by Clerk user ID
  // useConvexQuerySafe handles placeholder functions gracefully
  const convexUser = useConvexQuerySafe(
    api.queries.users.getByClerkUserId,
    clerkUser?.id ? { clerkUserId: clerkUser.id } : "skip"
  ) as any

  return {
    clerkUser,
    convexUser: convexUser ?? null,
    userId: convexUser?._id as Id<"users"> | undefined,
  }
}

