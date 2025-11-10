import { QueryCtx } from "../_generated/server";

/**
 * Get authenticated user from Convex context
 * Returns null if not authenticated
 */
export async function getAuthenticatedUser(ctx: QueryCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    return null;
  }

  // Extract Clerk user ID from identity token
  const clerkUserId = identity.subject;
  if (!clerkUserId) {
    return null;
  }

  return await ctx.db
    .query("users")
    .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", clerkUserId))
    .first();
}

/**
 * Require authenticated user or throw error
 */
export async function requireAuthenticatedUser(ctx: QueryCtx) {
  const user = await getAuthenticatedUser(ctx);
  if (!user) {
    throw new Error("Not authenticated");
  }
  return user;
}

