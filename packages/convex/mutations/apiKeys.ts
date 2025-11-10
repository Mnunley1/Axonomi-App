import { mutation } from "../_generated/server";
import { v } from "convex/values";
import { requireAuthenticatedUser } from "../lib/auth";

/**
 * Hash an API key (simple hash for now - in production use proper hashing)
 */
function hashApiKey(key: string): string {
  // Simple hash function - in production, use a proper hashing library
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    const char = key.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36);
}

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
 * Create a new API key
 */
export const create = mutation({
  args: {
    projectId: v.id("projects"),
    teamId: v.id("teams"),
    permissions: v.object({
      canIngest: v.boolean(),
      canQuery: v.boolean(),
      allowedEventTypes: v.optional(v.array(v.string())),
    }),
  },
  handler: async (ctx, args) => {
    await requireAuthenticatedUser(ctx);
    
    const apiKey = generateApiKey();
    const hashedKey = hashApiKey(apiKey);
    
    await ctx.db.insert("apiKeys", {
      projectId: args.projectId,
      teamId: args.teamId,
      key: hashedKey,
      permissions: args.permissions,
    });

    // Return the plain key (only shown once)
    return apiKey;
  },
});

/**
 * Update API key permissions
 */
export const update = mutation({
  args: {
    apiKeyId: v.id("apiKeys"),
    permissions: v.object({
      canIngest: v.boolean(),
      canQuery: v.boolean(),
      allowedEventTypes: v.optional(v.array(v.string())),
    }),
  },
  handler: async (ctx, args) => {
    await requireAuthenticatedUser(ctx);
    await ctx.db.patch(args.apiKeyId, {
      permissions: args.permissions,
    });
    return args.apiKeyId;
  },
});

/**
 * Revoke an API key
 */
export const revoke = mutation({
  args: {
    apiKeyId: v.id("apiKeys"),
  },
  handler: async (ctx, args) => {
    await requireAuthenticatedUser(ctx);
    await ctx.db.patch(args.apiKeyId, {
      revokedAt: Date.now(),
    });
    return args.apiKeyId;
  },
});

/**
 * Delete an API key
 */
export const remove = mutation({
  args: {
    apiKeyId: v.id("apiKeys"),
  },
  handler: async (ctx, args) => {
    await requireAuthenticatedUser(ctx);
    await ctx.db.delete(args.apiKeyId);
    return args.apiKeyId;
  },
});

