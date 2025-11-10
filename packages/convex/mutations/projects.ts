import { mutation } from "../_generated/server";
import { v } from "convex/values";
import { requireAuthenticatedUser } from "../lib/auth";

/**
 * Generate a secure API key
 * Uses timestamp and random number for uniqueness
 */
function generateApiKey(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 15);
  return `ax_${timestamp}_${random}`;
}

/**
 * Create a new project
 */
export const create = mutation({
  args: {
    organizationId: v.id("organizations"),
    teamId: v.id("teams"),
    name: v.string(),
    settings: v.optional(
      v.object({
        autoTracking: v.optional(v.boolean()),
        dataRetention: v.optional(v.number()),
      })
    ),
  },
  handler: async (ctx, args) => {
    await requireAuthenticatedUser(ctx);
    
    const apiKey = generateApiKey();
    
    return await ctx.db.insert("projects", {
      organizationId: args.organizationId,
      teamId: args.teamId,
      name: args.name,
      apiKey,
      settings: args.settings,
      createdAt: Date.now(),
    });
  },
});

/**
 * Update a project
 */
export const update = mutation({
  args: {
    projectId: v.id("projects"),
    name: v.optional(v.string()),
    settings: v.optional(
      v.object({
        autoTracking: v.optional(v.boolean()),
        dataRetention: v.optional(v.number()),
      })
    ),
  },
  handler: async (ctx, args) => {
    await requireAuthenticatedUser(ctx);
    const { projectId, ...updates } = args;
    await ctx.db.patch(projectId, updates);
    return projectId;
  },
});

/**
 * Regenerate API key for a project
 */
export const regenerateApiKey = mutation({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    await requireAuthenticatedUser(ctx);
    const newApiKey = generateApiKey();
    await ctx.db.patch(args.projectId, {
      apiKey: newApiKey,
    });
    return newApiKey;
  },
});

/**
 * Delete a project
 */
export const remove = mutation({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    await requireAuthenticatedUser(ctx);
    await ctx.db.delete(args.projectId);
    return args.projectId;
  },
});

