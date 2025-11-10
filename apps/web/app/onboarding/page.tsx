"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useUser } from "@/hooks/use-user"
import { useConvexMutationSafe } from "@/hooks/use-convex-mutation"
import { api } from "@workspace/convex/_generated/api"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  BarChart3,
  Users,
  TrendingUp,
  Headphones,
  ArrowRight,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

const roles = [
  {
    id: "Marketing",
    title: "Marketing",
    description: "Track campaigns, conversions, and user acquisition",
    icon: TrendingUp,
    color: "bg-blue-500",
  },
  {
    id: "Product",
    title: "Product",
    description: "Monitor feature usage, user journeys, and product metrics",
    icon: BarChart3,
    color: "bg-purple-500",
  },
  {
    id: "Executive",
    title: "Executive",
    description: "High-level business metrics and strategic insights",
    icon: TrendingUp,
    color: "bg-green-500",
  },
  {
    id: "Support",
    title: "Support",
    description: "User support metrics and customer satisfaction",
    icon: Headphones,
    color: "bg-orange-500",
  },
]

export default function OnboardingPage() {
  const router = useRouter()
  const { clerkUser, convexUser, userId } = useUser()
  const updateUserRole = useConvexMutationSafe(api.mutations.users.updateUserRole)
  const [selectedRole, setSelectedRole] = React.useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  // Redirect if already completed onboarding
  React.useEffect(() => {
    if (convexUser?.onboardingCompleted) {
      router.push("/dashboard")
    }
  }, [convexUser, router])

  // Redirect if not authenticated
  React.useEffect(() => {
    if (!clerkUser || !userId) {
      router.push("/sign-in")
    }
  }, [clerkUser, userId, router])

  const handleSubmit = async () => {
    if (!selectedRole || !userId) return

    setIsSubmitting(true)
    try {
      await updateUserRole({
        userId,
        userRole: selectedRole as "Marketing" | "Product" | "Executive" | "Support",
      })
      router.push("/dashboard")
    } catch (error) {
      console.error("Error updating user role:", error)
      setIsSubmitting(false)
    }
  }

  if (!clerkUser || !userId) {
    return null
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-4xl space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">
            Welcome to Analytics Platform
          </h1>
          <p className="text-xl text-muted-foreground">
            Let's personalize your experience. What's your primary role?
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {roles.map((role) => {
            const Icon = role.icon
            const isSelected = selectedRole === role.id
            return (
              <Card
                key={role.id}
                className={cn(
                  "cursor-pointer transition-all hover:border-primary",
                  isSelected && "border-primary ring-2 ring-primary"
                )}
                onClick={() => setSelectedRole(role.id)}
              >
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div
                      className={cn(
                        "flex h-12 w-12 items-center justify-center rounded-lg",
                        role.color,
                        "text-white"
                      )}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <CardTitle>{role.title}</CardTitle>
                      <CardDescription className="mt-1">
                        {role.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            )
          })}
        </div>

        <div className="flex justify-center">
          <Button
            size="lg"
            onClick={handleSubmit}
            disabled={!selectedRole || isSubmitting}
            className="min-w-[200px]"
          >
            {isSubmitting ? (
              "Setting up..."
            ) : (
              <>
                Continue
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          Don't worry, you can change this later in your settings.
        </p>
      </div>
    </div>
  )
}

