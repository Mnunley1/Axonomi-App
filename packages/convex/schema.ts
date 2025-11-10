import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  organizations: defineTable({
    clerkOrgId: v.string(),
    name: v.string(),
    settings: v.optional(
      v.object({
        branding: v.optional(v.object({})),
        features: v.optional(v.array(v.string())),
      })
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_clerk_org_id", ["clerkOrgId"])
    .index("by_created_at", ["createdAt"]),

  teams: defineTable({
    organizationId: v.id("organizations"),
    name: v.string(),
    description: v.optional(v.string()),
    permissions: v.object({
      canViewAnalytics: v.boolean(),
      canCreateDashboards: v.boolean(),
      canExportData: v.boolean(),
      canManageProjects: v.boolean(),
      canInviteMembers: v.boolean(),
      canViewBilling: v.boolean(),
      dataAccessScope: v.union(
        v.literal("all"),
        v.literal("team"),
        v.literal("project")
      ),
      allowedProjects: v.optional(v.array(v.id("projects"))),
    }),
    createdAt: v.number(),
  })
    .index("by_organization", ["organizationId"])
    .index("by_created_at", ["createdAt"]),

  teamMembers: defineTable({
    teamId: v.id("teams"),
    userId: v.id("users"),
    role: v.union(
      v.literal("Owner"),
      v.literal("Admin"),
      v.literal("Member")
    ),
    joinedAt: v.number(),
  })
    .index("by_team", ["teamId"])
    .index("by_user", ["userId"])
    .index("by_team_and_user", ["teamId", "userId"]),

  projects: defineTable({
    organizationId: v.id("organizations"),
    teamId: v.id("teams"),
    name: v.string(),
    apiKey: v.string(),
    settings: v.optional(
      v.object({
        autoTracking: v.optional(v.boolean()),
        dataRetention: v.optional(v.number()),
      })
    ),
    createdAt: v.number(),
  })
    .index("by_organization", ["organizationId"])
    .index("by_team", ["teamId"])
    .index("by_api_key", ["apiKey"])
    .index("by_created_at", ["createdAt"]),

  users: defineTable({
    clerkUserId: v.string(),
    email: v.string(),
    organizationId: v.id("organizations"),
    globalRole: v.optional(
      v.union(
        v.literal("Owner"),
        v.literal("Admin"),
        v.literal("Member")
      )
    ),
    userRole: v.optional(
      v.union(
        v.literal("Marketing"),
        v.literal("Product"),
        v.literal("Executive"),
        v.literal("Support")
      )
    ),
    onboardingCompleted: v.optional(v.boolean()),
  })
    .index("by_clerk_user_id", ["clerkUserId"])
    .index("by_email", ["email"])
    .index("by_organization", ["organizationId"]),

  dashboards: defineTable({
    projectId: v.id("projects"),
    teamId: v.id("teams"),
    name: v.string(),
    config: v.object({
      widgets: v.array(
        v.object({
          id: v.string(),
          type: v.string(),
          position: v.object({
            x: v.number(),
            y: v.number(),
            w: v.number(),
            h: v.number(),
          }),
          config: v.any(),
        })
      ),
      layout: v.optional(v.string()),
    }),
    isPublic: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_project", ["projectId"])
    .index("by_team", ["teamId"])
    .index("by_created_at", ["createdAt"]),

  apiKeys: defineTable({
    projectId: v.id("projects"),
    teamId: v.id("teams"),
    key: v.string(), // hashed
    permissions: v.object({
      canIngest: v.boolean(),
      canQuery: v.boolean(),
      allowedEventTypes: v.optional(v.array(v.string())),
    }),
    revokedAt: v.optional(v.number()),
  })
    .index("by_project", ["projectId"])
    .index("by_team", ["teamId"])
    .index("by_key", ["key"])
    .index("by_revoked", ["revokedAt"]),

  eventMetadata: defineTable({
    eventId: v.string(),
    projectId: v.id("projects"),
    eventName: v.string(),
    timestamp: v.number(),
    organizationId: v.id("organizations"),
    teamId: v.id("teams"),
  })
    .index("by_project", ["projectId"])
    .index("by_timestamp", ["timestamp"])
    .index("by_event_name", ["eventName"])
    .index("by_organization", ["organizationId"])
    .index("by_team", ["teamId"]),

  sharedItems: defineTable({
    itemId: v.string(),
    itemType: v.union(v.literal("dashboard"), v.literal("chart")),
    shareToken: v.string(),
    permissions: v.union(
      v.literal("private"),
      v.literal("view-only"),
      v.literal("public")
    ),
    createdBy: v.id("users"),
    createdAt: v.number(),
    expiresAt: v.optional(v.number()),
    password: v.optional(v.string()), // hashed
  })
    .index("by_item_id", ["itemId"])
    .index("by_share_token", ["shareToken"])
    .index("by_created_by", ["createdBy"])
    .index("by_created_at", ["createdAt"]),

  comments: defineTable({
    itemId: v.string(),
    userId: v.id("users"),
    content: v.string(),
    parentCommentId: v.optional(v.id("comments")),
    resolved: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_item_id", ["itemId"])
    .index("by_user", ["userId"])
    .index("by_parent", ["parentCommentId"])
    .index("by_created_at", ["createdAt"]),
});

