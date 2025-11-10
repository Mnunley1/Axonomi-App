"use client"

import * as React from "react"
import { api } from "@workspace/convex/_generated/api"
import { useOrganizationId } from "@/hooks/use-organization"
import { useConvexQuerySafe } from "@/hooks/use-convex-query"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"

export function TeamSelector() {
  const organizationId = useOrganizationId()
  
  // useConvexQuerySafe handles placeholder functions gracefully
  // Returns null if Convex is not initialized
  const teams = useConvexQuerySafe(
    api.queries.teams.getByOrganization,
    organizationId ? { organizationId } : "skip"
  ) as any

  const [selectedTeam, setSelectedTeam] = React.useState<string>("")

  // Return null if no organization, no teams, or Convex not initialized
  if (!organizationId || !teams || teams.length === 0) {
    return null
  }

  return (
    <Select value={selectedTeam} onValueChange={setSelectedTeam}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Select team" />
      </SelectTrigger>
      <SelectContent>
        {teams.map((team) => (
          <SelectItem key={team._id} value={team._id}>
            {team.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

