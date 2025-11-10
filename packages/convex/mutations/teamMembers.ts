import { mutation } from "../_generated/server";
import { v } from "convex/values";
import { requireAuthenticatedUser } from "../lib/auth";

/**
 * Add a user to a team
 */
export const add = mutation({
  args: {
    teamId: v.id("teams"),
    userId: v.id("users"),
    role: v.union(v.literal("Owner"), v.literal("Admin"), v.literal("Member")),
  },
  handler: async (ctx, args) => {
    const user = await requireAuthenticatedUser(ctx);
    
    // Check if user is already a member
    const existing = await ctx.db
      .query("teamMembers")
      .withIndex("by_team_and_user", (q) => 
        q.eq("teamId", args.teamId).eq("userId", args.userId)
      )
      .first();

    if (existing) {
      // Update role if already a member
      await ctx.db.patch(existing._id, {
        role: args.role,
      });
      return existing._id;
    }

    return await ctx.db.insert("teamMembers", {
      teamId: args.teamId,
      userId: args.userId,
      role: args.role,
      joinedAt: Date.now(),
    });
  },
});

/**
 * Update team member role
 */
export const updateRole = mutation({
  args: {
    teamMemberId: v.id("teamMembers"),
    role: v.union(v.literal("Owner"), v.literal("Admin"), v.literal("Member")),
  },
  handler: async (ctx, args) => {
    await requireAuthenticatedUser(ctx);
    await ctx.db.patch(args.teamMemberId, {
      role: args.role,
    });
    return args.teamMemberId;
  },
});

/**
 * Remove a user from a team
 */
export const remove = mutation({
  args: {
    teamMemberId: v.id("teamMembers"),
  },
  handler: async (ctx, args) => {
    await requireAuthenticatedUser(ctx);
    await ctx.db.delete(args.teamMemberId);
    return args.teamMemberId;
  },
});

