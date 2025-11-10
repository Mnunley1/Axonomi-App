"use client"

import * as React from "react"
import { useState } from "react"
import { useCurrentOrganization } from "@/hooks/use-organization"
import { useConvexQuerySafe } from "@/hooks/use-convex-query"
import { api } from "@workspace/convex/_generated/api"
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import { Copy, Eye, EyeOff, Trash2 } from "lucide-react"

export default function ApiKeysSettingsPage() {
  const { convexOrg } = useCurrentOrganization()
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({})
  
  const projects = useConvexQuerySafe(
    api.queries.projects.getByOrganization,
    convexOrg?._id ? { organizationId: convexOrg._id } : "skip"
  ) as any

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const toggleKeyVisibility = (keyId: string) => {
    setShowKeys((prev) => ({
      ...prev,
      [keyId]: !prev[keyId],
    }))
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>API Keys</CardTitle>
          <CardDescription>
            Manage API keys for your projects. Keep your keys secure and never
            share them publicly.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {projects && projects.length > 0 ? (
            <div className="space-y-4">
              {projects.map((project: any) => (
                <Card key={project._id}>
                  <CardHeader>
                    <CardTitle className="text-lg">{project.name}</CardTitle>
                    <CardDescription>Project API Key</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>API Key</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          type={showKeys[project._id] ? "text" : "password"}
                          value={project.apiKey || "ax_••••••••••••••••"}
                          readOnly
                          className="font-mono"
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => toggleKeyVisibility(project._id)}
                        >
                          {showKeys[project._id] ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleCopy(project.apiKey || "")}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        Regenerate
                      </Button>
                      <Button variant="destructive" size="sm">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Revoke
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No projects found. Create a project to generate API keys.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

