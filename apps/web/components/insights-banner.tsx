"use client"

import * as React from "react"
import { AlertCircle, TrendingUp, TrendingDown, Info } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/alert"

interface Insight {
  type: "positive" | "negative" | "neutral" | "info"
  title: string
  description: string
  action?: string
}

interface InsightsBannerProps {
  insights?: Insight[]
  className?: string
}

export function InsightsBanner({ insights, className }: InsightsBannerProps) {
  // Default insights if none provided
  const defaultInsights: Insight[] = [
    {
      type: "positive",
      title: "Sign-ups increased 45% on mobile this week",
      description: "Mobile traffic grew 50%, driving most new users.",
      action: "Optimize mobile onboarding flow",
    },
  ]

  const displayInsights = insights || defaultInsights

  if (displayInsights.length === 0) {
    return null
  }

  const getIcon = (type: Insight["type"]) => {
    switch (type) {
      case "positive":
        return <TrendingUp className="h-4 w-4" />
      case "negative":
        return <TrendingDown className="h-4 w-4" />
      case "info":
        return <Info className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
    }
  }

  const getVariant = (type: Insight["type"]) => {
    switch (type) {
      case "positive":
        return "default"
      case "negative":
        return "destructive"
      case "info":
        return "default"
      default:
        return "default"
    }
  }

  return (
    <div className={cn("space-y-4", className)}>
      {displayInsights.map((insight, index) => (
        <Alert key={index} variant={getVariant(insight.type)}>
          <div className="flex items-start gap-3">
            {getIcon(insight.type)}
            <div className="flex-1">
              <AlertTitle>{insight.title}</AlertTitle>
              <AlertDescription className="mt-1">
                {insight.description}
                {insight.action && (
                  <span className="block mt-2 font-medium">
                    Action: {insight.action}
                  </span>
                )}
              </AlertDescription>
            </div>
          </div>
        </Alert>
      ))}
    </div>
  )
}

