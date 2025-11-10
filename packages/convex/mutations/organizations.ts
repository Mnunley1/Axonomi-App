import { mutation } from "../_generated/server";
import { v } from "convex/values";

/**
 * Create a new organization
 */
export const create = mutation({
  args: {
    clerkOrgId: v.string(),
    name: v.string(),
    settings: v.optional(
      v.object({
        branding: v.optional(v.object({})),
        features: v.optional(v.array(v.string())),
      })
    ),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("organizations", {
      clerkOrgId: args.clerkOrgId,
      name: args.name,
      settings: args.settings,
      createdAt: now,
      updatedAt: now,
    });
  },
});

/**
 * Update an organization
 */
export const update = mutation({
  args: {
    organizationId: v.id("organizations"),
    name: v.optional(v.string()),
    settings: v.optional(
      v.object({
        branding: v.optional(v.object({})),
        features: v.optional(v.array(v.string())),
      })
    ),
  },
  handler: async (ctx, args) => {
    const { organizationId, ...updates } = args;
    await ctx.db.patch(organizationId, {
      ...updates,
      updatedAt: Date.now(),
    });
    return organizationId;
  },
});

