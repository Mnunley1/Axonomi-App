"use client"

import { RealtimeMetrics } from "@/components/realtime-metrics"
import { InsightsBanner } from "@/components/insights-banner"
import { useCurrentOrganization } from "@/hooks/use-organization"
import { useConvexQuerySafe } from "@/hooks/use-convex-query"
import { api } from "@workspace/convex/_generated/api"

export default function DashboardPage() {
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
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your analytics and key metrics
        </p>
      </div>

      <RealtimeMetrics teamId={teamId} />

      <InsightsBanner />
    </div>
  )
}

