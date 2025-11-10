import { redirect } from "next/navigation"

export default function AnalyticsPage() {
  // Redirect to events by default
  redirect("/analytics/events")
}

