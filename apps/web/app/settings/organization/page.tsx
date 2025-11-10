"use client"

import * as React from "react"
import { useCurrentOrganization } from "@/hooks/use-organization"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"

export default function OrganizationSettingsPage() {
  const { clerkOrg } = useCurrentOrganization()

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Organization Details</CardTitle>
          <CardDescription>
            Manage your organization information and settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="org-name">Organization Name</Label>
            <Input
              id="org-name"
              defaultValue={clerkOrg?.name || ""}
              placeholder="Your organization name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="org-slug">Organization Slug</Label>
            <Input
              id="org-slug"
              defaultValue={clerkOrg?.slug || ""}
              placeholder="organization-slug"
              disabled
            />
            <p className="text-sm text-muted-foreground">
              Organization slug cannot be changed
            </p>
          </div>
          <Button>Save changes</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
          <CardDescription>
            Manage organization members and their roles
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Member management is handled through Clerk. Use the organization
            switcher to manage members.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

