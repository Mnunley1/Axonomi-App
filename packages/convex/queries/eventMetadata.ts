import { query } from "../_generated/server";
import { v } from "convex/values";

/**
 * Get event metadata by project
 */
export const getByProject = query({
  args: {
    projectId: v.id("projects"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let q = ctx.db
      .query("eventMetadata")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .order("desc");

    if (args.limit) {
      return await q.take(args.limit);
    }

    return await q.collect();
  },
});

/**
 * Get event metadata by team
 */
export const getByTeam = query({
  args: {
    teamId: v.id("teams"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let q = ctx.db
      .query("eventMetadata")
      .withIndex("by_team", (q) => q.eq("teamId", args.teamId))
      .order("desc");

    if (args.limit) {
      return await q.take(args.limit);
    }

    return await q.collect();
  },
});

/**
 * Get recent events for real-time dashboard
 */
export const getRecent = query({
  args: {
    teamId: v.id("teams"),
    projectId: v.optional(v.id("projects")),
    since: v.number(), // Unix timestamp
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let q = ctx.db
      .query("eventMetadata")
      .withIndex("by_team", (q) => q.eq("teamId", args.teamId))
      .filter((q) => q.gte(q.field("timestamp"), args.since))
      .order("desc");

    if (args.projectId) {
      q = q.filter((q) => q.eq(q.field("projectId"), args.projectId));
    }

    if (args.limit) {
      return await q.take(args.limit);
    }

    return await q.collect();
  },
});

/**
 * Get event counts by event name
 */
export const getEventCounts = query({
  args: {
    teamId: v.id("teams"),
    projectId: v.optional(v.id("projects")),
    since: v.number(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let q = ctx.db
      .query("eventMetadata")
      .withIndex("by_team", (q) => q.eq("teamId", args.teamId))
      .filter((q) => q.gte(q.field("timestamp"), args.since))
      .order("desc");

    if (args.projectId) {
      q = q.filter((q) => q.eq(q.field("projectId"), args.projectId));
    }

    const events = args.limit ? await q.take(args.limit) : await q.collect();

    // Group by event name and count
    const counts: Record<string, number> = {};
    for (const event of events) {
      counts[event.eventName] = (counts[event.eventName] || 0) + 1;
    }

    return Object.entries(counts)
      .map(([eventName, count]) => ({ eventName, count }))
      .sort((a, b) => b.count - a.count);
  },
});

/**
 * Get events by event name
 */
export const getByEventName = query({
  args: {
    teamId: v.id("teams"),
    eventName: v.string(),
    since: v.optional(v.number()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let q = ctx.db
      .query("eventMetadata")
      .withIndex("by_event_name", (q) => q.eq("eventName", args.eventName))
      .filter((q) => q.eq(q.field("teamId"), args.teamId))
      .order("desc");

    if (args.since) {
      q = q.filter((q) => q.gte(q.field("timestamp"), args.since));
    }

    if (args.limit) {
      return await q.take(args.limit);
    }

    return await q.collect();
  },
});


