import { MetricCard } from "@/components/metric-card"
import { InsightsBanner } from "@/components/insights-banner"

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your analytics and key metrics
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Events"
          value={1200000}
          trend={{
            value: 15,
            period: "last week",
            direction: "up",
          }}
          description="All tracked events"
          helpText="Total number of events tracked across all your projects in the selected time period."
        />
        <MetricCard
          title="Active Users"
          value={5234}
          trend={{
            value: 8,
            period: "yesterday",
            direction: "up",
          }}
          description="Users who performed actions"
          helpText="Number of unique users who triggered at least one event in the selected time period."
        />
        <MetricCard
          title="Events per Second"
          value={23}
          trend={{
            value: 5,
            period: "last hour",
            direction: "up",
          }}
          description="Current event rate"
          helpText="Average number of events being tracked per second right now."
        />
        <MetricCard
          title="Conversion Rate"
          value="2.4%"
          trend={{
            value: 0.3,
            period: "last week",
            direction: "up",
          }}
          description="Overall conversion"
          helpText="Percentage of users who completed a conversion event (e.g., signup, purchase)."
        />
      </div>

      <InsightsBanner />
    </div>
  )
}

