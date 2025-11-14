"use client"

import { useEventCounts } from "@/hooks/use-analytics"
import { MetricCard } from "@/components/metric-card"
import { useMemo } from "react"
import type { Id } from "@workspace/convex/_generated/dataModel"

interface RealtimeMetricsProps {
  teamId: Id<"teams"> | null
  projectId?: Id<"projects"> | null
}

export function RealtimeMetrics({ teamId, projectId }: RealtimeMetricsProps) {
  // Get event counts for last hour
  const eventCounts = useEventCounts(teamId, projectId, 3600)
  
  // Get event counts for last 5 minutes (for events per second calculation)
  const recentCounts = useEventCounts(teamId, projectId, 300)

  const metrics = useMemo(() => {
    if (!eventCounts || !recentCounts) {
      return {
        totalEvents: 0,
        uniqueEvents: 0,
        eventsPerSecond: 0,
        topEvent: null as { name: string; count: number } | null,
      }
    }

    const totalEvents = eventCounts.reduce((sum, item) => sum + item.count, 0)
    const uniqueEvents = eventCounts.length
    const recentTotal = recentCounts.reduce((sum, item) => sum + item.count, 0)
    const eventsPerSecond = recentTotal / 300 // 5 minutes = 300 seconds
    const topEvent = eventCounts.length > 0 
      ? { name: eventCounts[0].eventName, count: eventCounts[0].count }
      : null

    return {
      totalEvents,
      uniqueEvents,
      eventsPerSecond: Math.round(eventsPerSecond * 10) / 10, // Round to 1 decimal
      topEvent,
    }
  }, [eventCounts, recentCounts])

  // Calculate trend (compare last 5 minutes to previous 5 minutes)
  const previousCounts = useEventCounts(teamId, projectId, 600) // Last 10 minutes
  const trend = useMemo(() => {
    if (!recentCounts || !previousCounts) {
      return { value: 0, direction: "neutral" as const }
    }

    const recentTotal = recentCounts.reduce((sum, item) => sum + item.count, 0)
    const previousTotal = previousCounts
      .filter(item => !recentCounts.some(recent => recent.eventName === item.eventName))
      .reduce((sum, item) => sum + item.count, 0)
    
    if (previousTotal === 0) {
      return { value: 0, direction: "neutral" as const }
    }

    const change = ((recentTotal - previousTotal) / previousTotal) * 100
    return {
      value: Math.abs(Math.round(change)),
      direction: change > 0 ? "up" as const : change < 0 ? "down" as const : "neutral" as const,
    }
  }, [recentCounts, previousCounts])

  if (!eventCounts) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <MetricCard
        title="Total Events"
        value={metrics.totalEvents.toLocaleString()}
        trend={{
          value: trend.value,
          period: "last 5 min",
          direction: trend.direction,
        }}
        description="Events in the last hour"
        helpText="Total number of events tracked in the last hour."
      />
      <MetricCard
        title="Event Types"
        value={metrics.uniqueEvents}
        description="Unique event types"
        helpText="Number of different event types tracked in the last hour."
      />
      <MetricCard
        title="Events per Second"
        value={metrics.eventsPerSecond.toFixed(1)}
        trend={{
          value: trend.value,
          period: "last 5 min",
          direction: trend.direction,
        }}
        description="Current event rate"
        helpText="Average number of events being tracked per second right now."
      />
      <MetricCard
        title="Top Event"
        value={metrics.topEvent?.name || "N/A"}
        description={metrics.topEvent ? `${metrics.topEvent.count.toLocaleString()} occurrences` : "No events"}
        helpText={metrics.topEvent ? `Most frequent event type in the last hour with ${metrics.topEvent.count} occurrences.` : "No events tracked yet."}
      />
    </div>
  )
}


