"use client"

import { RealtimeEventStream } from "@/components/realtime-event-stream"
import { RealtimeMetrics } from "@/components/realtime-metrics"
import { useCurrentOrganization } from "@/hooks/use-organization"
import { useConvexQuerySafe } from "@/hooks/use-convex-query"
import { api } from "@workspace/convex/_generated/api"

export default function RealtimePage() {
  const { convexOrg } = useCurrentOrganization()
  
  // Get first team for now (in production, use team selector)
  const teams = useConvexQuerySafe(
    api.queries.teams.getByOrganization,
    convexOrg?._id ? { organizationId: convexOrg._id } : "skip"
  )
  
  const teamId = teams && teams.length > 0 ? teams[0]._id : null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Real-time</h1>
        <p className="text-muted-foreground">
          Monitor events as they happen in real-time
        </p>
      </div>

      <RealtimeMetrics teamId={teamId} />

      <div className="grid gap-6 lg:grid-cols-2">
        <RealtimeEventStream teamId={teamId} limit={100} />
      </div>
    </div>
  )
}

