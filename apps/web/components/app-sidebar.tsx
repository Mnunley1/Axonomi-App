"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  BarChart3,
  Users,
  Settings,
  FolderKanban,
  type LucideIcon,
} from "lucide-react"
import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavUser } from "@workspace/ui/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@workspace/ui/components/sidebar"
import { useUser } from "@/hooks/use-user"
import { useCurrentOrganization } from "@/hooks/use-organization"
import { useConvexQuerySafe } from "@/hooks/use-convex-query"
import { api } from "@workspace/convex/_generated/api"

// Navigation items for the analytics platform
const navMainItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
    isActive: false,
    items: [
      {
        title: "Overview",
        url: "/dashboard",
      },
      {
        title: "Real-time",
        url: "/dashboard/realtime",
      },
    ],
  },
  {
    title: "Analytics",
    url: "/analytics",
    icon: BarChart3,
    items: [
      {
        title: "Events",
        url: "/analytics/events",
      },
      {
        title: "Funnels",
        url: "/analytics/funnels",
      },
      {
        title: "Retention",
        url: "/analytics/retention",
      },
      {
        title: "Cohorts",
        url: "/analytics/cohorts",
      },
    ],
  },
  {
    title: "Users",
    url: "/users",
    icon: Users,
    items: [
      {
        title: "All Users",
        url: "/users",
      },
      {
        title: "Segments",
        url: "/users/segments",
      },
      {
        title: "Properties",
        url: "/users/properties",
      },
    ],
  },
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
    items: [
      {
        title: "General",
        url: "/settings",
      },
      {
        title: "Team",
        url: "/settings/team",
      },
      {
        title: "Billing",
        url: "/settings/billing",
      },
      {
        title: "API Keys",
        url: "/settings/api-keys",
      },
    ],
  },
]

// Memoized component to prevent re-renders on navigation
// Only re-renders when actual data changes, not just pathname
const AppSidebarContent = React.memo(function AppSidebarContent({
  pathname,
  clerkUser,
  clerkOrg,
  organizationList,
  teams,
}: {
  pathname: string | null
  clerkUser: any
  clerkOrg: any
  organizationList: any
  teams: any
}) {
  // Update active state based on current pathname
  const navMain = React.useMemo(() => {
    return navMainItems.map((item) => ({
      ...item,
      isActive: pathname === item.url || pathname?.startsWith(item.url + "/"),
    }))
  }, [pathname])

  // Format teams/organizations for TeamSwitcher
  const teamsData = React.useMemo(() => {
    if (!organizationList || organizationList.length === 0) {
      // If no organizations, show current org if available
      if (clerkOrg) {
        return [
          {
            name: clerkOrg.name || "Organization",
            logo: FolderKanban as LucideIcon,
            plan: clerkOrg.membersCount
              ? `${clerkOrg.membersCount} members`
              : "Free",
          },
        ]
      }
      return []
    }
    return organizationList.map((org: any) => ({
      name: org.organization.name || "Organization",
      logo: FolderKanban as LucideIcon,
      plan: org.organization.membersCount
        ? `${org.organization.membersCount} members`
        : "Free",
    }))
  }, [organizationList, clerkOrg])

  // Format projects/teams for NavProjects
  const projectsData = React.useMemo(() => {
    if (!teams || teams.length === 0) {
      return []
    }
    return teams.map((team: any) => ({
      name: team.name || "Untitled Team",
      url: `/teams/${team._id}`,
      icon: FolderKanban as LucideIcon,
    }))
  }, [teams])

  // Format user data for NavUser
  const userData = React.useMemo(() => {
    if (!clerkUser) {
      return {
        name: "Guest",
        email: "",
        avatar: "",
      }
    }
    return {
      name: clerkUser.fullName || clerkUser.firstName || "User",
      email: clerkUser.primaryEmailAddress?.emailAddress || "",
      avatar: clerkUser.imageUrl || "",
    }
  }, [clerkUser])

  return (
    <>
      <SidebarHeader>
        {teamsData.length > 0 ? (
          <TeamSwitcher teams={teamsData} />
        ) : (
          <div className="flex h-16 items-center px-6">
            <h1 className="text-lg font-semibold">Analytics Platform</h1>
          </div>
        )}
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
        {projectsData.length > 0 && <NavProjects projects={projectsData} />}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
      <SidebarRail />
    </>
  )
})

export const AppSidebar = React.memo(function AppSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const { clerkUser } = useUser()
  const { clerkOrg, organizationList } = useCurrentOrganization()
  
  // Get teams from Convex (if available)
  const organizationId = clerkOrg?.id
  const teams = useConvexQuerySafe(
    api.queries.teams.getByOrganization,
    organizationId ? { organizationId } : "skip"
  ) as any

  return (
    <Sidebar collapsible="icon" {...props}>
      <AppSidebarContent
        pathname={pathname}
        clerkUser={clerkUser}
        clerkOrg={clerkOrg}
        organizationList={organizationList}
        teams={teams}
      />
    </Sidebar>
  )
})
