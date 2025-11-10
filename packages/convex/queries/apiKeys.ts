import { query } from "../_generated/server";
import { v } from "convex/values";

/**
 * Get API keys by project
 */
export const getByProject = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("apiKeys")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .filter((q) => q.eq(q.field("revokedAt"), undefined))
      .collect();
  },
});

/**
 * Get API keys by team
 */
export const getByTeam = query({
  args: { teamId: v.id("teams") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("apiKeys")
      .withIndex("by_team", (q) => q.eq("teamId", args.teamId))
      .filter((q) => q.eq(q.field("revokedAt"), undefined))
      .collect();
  },
});

/**
 * Get API key by ID
 */
export const getById = query({
  args: { apiKeyId: v.id("apiKeys") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.apiKeyId);
  },
});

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
 * Validate API key (for authentication)
 */
export const validate = query({
  args: { apiKey: v.string() },
  handler: async (ctx, args) => {
    const hashedKey = hashApiKey(args.apiKey);
    
    const apiKeyRecord = await ctx.db
      .query("apiKeys")
      .withIndex("by_key", (q) => q.eq("key", hashedKey))
      .first();

    if (!apiKeyRecord || apiKeyRecord.revokedAt) {
      return null;
    }

    return apiKeyRecord;
  },
});

