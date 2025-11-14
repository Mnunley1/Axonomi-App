"use client"

import { useConvexQuerySafe } from "./use-convex-query"
import { useAction } from "convex/react"
import { api } from "@workspace/convex/_generated/api"
import { useMemo } from "react"
import type { Id } from "@workspace/convex/_generated/dataModel"

/**
 * Hook to get recent events for real-time dashboard
 */
export function useRecentEvents(
  teamId: Id<"teams"> | null,
  projectId?: Id<"projects"> | null,
  limit: number = 50
) {
  const since = useMemo(() => {
    // Last 5 minutes
    return Math.floor(Date.now() / 1000) - 5 * 60
  }, [])

  return useConvexQuerySafe(
    api.queries.eventMetadata.getRecent,
    teamId
      ? {
          teamId,
          projectId: projectId || undefined,
          since,
          limit,
        }
      : "skip"
  )
}

/**
 * Hook to get event counts by event name
 */
export function useEventCounts(
  teamId: Id<"teams"> | null,
  projectId?: Id<"projects"> | null,
  sinceSeconds: number = 3600 // Last hour by default
) {
  const since = useMemo(() => {
    return Math.floor(Date.now() / 1000) - sinceSeconds
  }, [sinceSeconds])

  return useConvexQuerySafe(
    api.queries.eventMetadata.getEventCounts,
    teamId
      ? {
          teamId,
          projectId: projectId || undefined,
          since,
        }
      : "skip"
  )
}

/**
 * Hook to get analytics data from Encore
 */
export function useEncoreAnalytics() {
  const queryAnalytics = useAction(api.actions.encore.queryAnalytics)
  const queryFunnel = useAction(api.actions.encore.queryFunnel)
  const getEventCounts = useAction(api.actions.encore.getEventCounts)

  return {
    queryAnalytics,
    queryFunnel,
    getEventCounts,
  }
}

