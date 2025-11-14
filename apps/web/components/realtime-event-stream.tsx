"use client"

import { useRecentEvents } from "@/hooks/use-analytics"
import { useCurrentOrganization } from "@/hooks/use-organization"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { formatDistanceToNow } from "date-fns"
import { Activity } from "lucide-react"
import { useMemo } from "react"

interface RealtimeEventStreamProps {
  teamId: string | null
  projectId?: string | null
  limit?: number
}

export function RealtimeEventStream({
  teamId,
  projectId,
  limit = 50,
}: RealtimeEventStreamProps) {
  const events = useRecentEvents(
    teamId as any,
    projectId as any,
    limit
  )

  const formattedEvents = useMemo(() => {
    if (!events) return []

    return events.map((event) => ({
      ...event,
      timeAgo: formatDistanceToNow(new Date(event.timestamp * 1000), {
        addSuffix: true,
      }),
      time: new Date(event.timestamp * 1000).toLocaleTimeString(),
    }))
  }, [events])

  if (!events) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Real-time Events</CardTitle>
          <CardDescription>
            Loading recent events...
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">
            Waiting for events...
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Real-time Events</CardTitle>
            <CardDescription>
              Events from the last 5 minutes
            </CardDescription>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Activity className="h-4 w-4 text-green-500 animate-pulse" />
            <span>Live</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {formattedEvents.length === 0 ? (
          <div className="text-sm text-muted-foreground text-center py-8">
            No events in the last 5 minutes
          </div>
        ) : (
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {formattedEvents.map((event, index) => (
              <div
                key={`${event._id}-${index}`}
                className="flex items-start justify-between gap-4 p-3 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">
                      {event.eventName}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {event.timeAgo}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {event.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

