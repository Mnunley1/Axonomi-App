import { mutation } from "../_generated/server";
import { v } from "convex/values";

/**
 * Create or update a user from Clerk
 */
export const upsertFromClerk = mutation({
  args: {
    clerkUserId: v.string(),
    email: v.string(),
    organizationId: v.id("organizations"),
    globalRole: v.optional(
      v.union(v.literal("Owner"), v.literal("Admin"), v.literal("Member"))
    ),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", args.clerkUserId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        email: args.email,
        organizationId: args.organizationId,
        globalRole: args.globalRole,
      });
      return existing._id;
    }

    return await ctx.db.insert("users", {
      clerkUserId: args.clerkUserId,
      email: args.email,
      organizationId: args.organizationId,
      globalRole: args.globalRole,
      onboardingCompleted: false,
    });
  },
});

/**
 * Update user role and complete onboarding
 */
export const updateUserRole = mutation({
  args: {
    userId: v.id("users"),
    userRole: v.union(
      v.literal("Marketing"),
      v.literal("Product"),
      v.literal("Executive"),
      v.literal("Support")
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, {
      userRole: args.userRole,
      onboardingCompleted: true,
    });
    return args.userId;
  },
});
