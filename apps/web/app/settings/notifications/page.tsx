"use client"

import * as React from "react"
import { Label } from "@workspace/ui/components/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Switch } from "@workspace/ui/components/switch"
import { Button } from "@workspace/ui/components/button"

export default function NotificationsSettingsPage() {
  const [emailNotifications, setEmailNotifications] = React.useState(true)
  const [weeklyDigest, setWeeklyDigest] = React.useState(true)
  const [alerts, setAlerts] = React.useState(true)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Email Notifications</CardTitle>
          <CardDescription>
            Configure how you receive email notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Email notifications</Label>
              <p className="text-sm text-muted-foreground">
                Receive email updates about your account and analytics
              </p>
            </div>
            <Switch
              checked={emailNotifications}
              onCheckedChange={setEmailNotifications}
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Weekly digest</Label>
              <p className="text-sm text-muted-foreground">
                Get a weekly summary of your analytics
              </p>
            </div>
            <Switch checked={weeklyDigest} onCheckedChange={setWeeklyDigest} />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Alerts</Label>
              <p className="text-sm text-muted-foreground">
                Receive alerts for important events and anomalies
              </p>
            </div>
            <Switch checked={alerts} onCheckedChange={setAlerts} />
          </div>
          <Button className="mt-4">Save preferences</Button>
        </CardContent>
      </Card>
    </div>
  )
}

