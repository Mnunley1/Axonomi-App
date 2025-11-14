import { mutation } from "../_generated/server";
import { v } from "convex/values";

/**
 * Store event metadata for real-time queries
 * Called by Encore processing service via webhook
 */
export const create = mutation({
  args: {
    eventId: v.string(),
    projectId: v.id("projects"),
    eventName: v.string(),
    timestamp: v.number(),
    organizationId: v.id("organizations"),
    teamId: v.id("teams"),
  },
  handler: async (ctx, args) => {
    // Check if event already exists
    const existing = await ctx.db
      .query("eventMetadata")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .filter((q) => q.eq(q.field("eventId"), args.eventId))
      .first();

    if (existing) {
      // Event already exists, skip
      return existing._id;
    }

    // Create new event metadata
    return await ctx.db.insert("eventMetadata", {
      eventId: args.eventId,
      projectId: args.projectId,
      eventName: args.eventName,
      timestamp: args.timestamp,
      organizationId: args.organizationId,
      teamId: args.teamId,
    });
  },
});

/**
 * Batch create event metadata
 */
export const createBatch = mutation({
  args: {
    events: v.array(
      v.object({
        eventId: v.string(),
        projectId: v.id("projects"),
        eventName: v.string(),
        timestamp: v.number(),
        organizationId: v.id("organizations"),
        teamId: v.id("teams"),
      })
    ),
  },
  handler: async (ctx, args) => {
    const ids: string[] = [];

    for (const event of args.events) {
      // Check if event already exists
      const existing = await ctx.db
        .query("eventMetadata")
        .withIndex("by_project", (q) => q.eq("projectId", event.projectId))
        .filter((q) => q.eq(q.field("eventId"), event.eventId))
        .first();

      if (!existing) {
        const id = await ctx.db.insert("eventMetadata", {
          eventId: event.eventId,
          projectId: event.projectId,
          eventName: event.eventName,
          timestamp: event.timestamp,
          organizationId: event.organizationId,
          teamId: event.teamId,
        });
        ids.push(id);
      } else {
        ids.push(existing._id);
      }
    }

    return ids;
  },
});


