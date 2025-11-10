import { mutation } from "../_generated/server";
import { v } from "convex/values";

/**
 * Create a new team
 */
export const create = mutation({
  args: {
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
      dataAccessScope: v.union(v.literal("all"), v.literal("team"), v.literal("project")),
      allowedProjects: v.optional(v.array(v.id("projects"))),
    }),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("teams", {
      organizationId: args.organizationId,
      name: args.name,
      description: args.description,
      permissions: args.permissions,
      createdAt: Date.now(),
    });
  },
});

/**
 * Update a team
 */
export const update = mutation({
  args: {
    teamId: v.id("teams"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    permissions: v.optional(
      v.object({
        canViewAnalytics: v.boolean(),
        canCreateDashboards: v.boolean(),
        canExportData: v.boolean(),
        canManageProjects: v.boolean(),
        canInviteMembers: v.boolean(),
        canViewBilling: v.boolean(),
        dataAccessScope: v.union(v.literal("all"), v.literal("team"), v.literal("project")),
        allowedProjects: v.optional(v.array(v.id("projects"))),
      })
    ),
  },
  handler: async (ctx, args) => {
    const { teamId, ...updates } = args;
    await ctx.db.patch(teamId, updates);
    return teamId;
  },
});

