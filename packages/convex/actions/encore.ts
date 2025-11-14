import { action } from "../_generated/server";
import { v } from "convex/values";

const ENCORE_API_URL = process.env.ENCORE_API_URL || "";
const ENCORE_API_KEY = process.env.ENCORE_API_KEY || "";

/**
 * Call Encore analytics service for custom queries
 */
export const queryAnalytics = action({
  args: {
    query: v.string(),
    params: v.optional(v.any()),
    teamId: v.id("teams"),
    projectId: v.optional(v.id("projects")),
  },
  handler: async (ctx, args) => {
    if (!ENCORE_API_URL) {
      return { data: null, error: "ENCORE_API_URL not configured" };
    }

    try {
      const response = await fetch(`${ENCORE_API_URL}/analytics/query`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(ENCORE_API_KEY && { Authorization: `Bearer ${ENCORE_API_KEY}` }),
        },
        body: JSON.stringify({
          query: args.query,
          params: args.params || {},
          team_id: args.teamId,
          project_id: args.projectId,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        return {
          data: null,
          error: `Encore API error: ${response.status} ${errorText}`,
        };
      }

      const result = await response.json();
      return { data: result.data, error: result.error || null };
    } catch (error) {
      return {
        data: null,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});

/**
 * Call Encore analytics service for funnel analysis
 */
export const queryFunnel = action({
  args: {
    steps: v.array(
      v.object({
        eventName: v.string(),
        properties: v.optional(v.any()),
      })
    ),
    dateRange: v.object({
      start: v.number(),
      end: v.number(),
    }),
    teamId: v.id("teams"),
    projectId: v.optional(v.id("projects")),
  },
  handler: async (ctx, args) => {
    if (!ENCORE_API_URL) {
      return { data: null, error: "ENCORE_API_URL not configured" };
    }

    try {
      const response = await fetch(`${ENCORE_API_URL}/analytics/funnel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(ENCORE_API_KEY && { Authorization: `Bearer ${ENCORE_API_KEY}` }),
        },
        body: JSON.stringify({
          steps: args.steps,
          date_range: args.dateRange,
          team_id: args.teamId,
          project_id: args.projectId,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        return {
          data: null,
          error: `Encore API error: ${response.status} ${errorText}`,
        };
      }

      const result = await response.json();
      return { data: result, error: null };
    } catch (error) {
      return {
        data: null,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});

/**
 * Get event counts for a time range (for real-time dashboard)
 */
export const getEventCounts = action({
  args: {
    teamId: v.id("teams"),
    projectId: v.optional(v.id("projects")),
    startTime: v.number(),
    endTime: v.number(),
    eventName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (!ENCORE_API_URL) {
      return { data: null, error: "ENCORE_API_URL not configured" };
    }

    // Build query for event counts
    let query = `
      SELECT 
        event_name,
        COUNT(*) as count,
        COUNT(DISTINCT user_id) as unique_users
      FROM events
      WHERE team_id = '${args.teamId}'
        AND timestamp >= toDateTime(${args.startTime})
        AND timestamp <= toDateTime(${args.endTime})
    `;

    if (args.projectId) {
      query += ` AND project_id = '${args.projectId}'`;
    }

    if (args.eventName) {
      query += ` AND event_name = '${args.eventName}'`;
    }

    query += ` GROUP BY event_name ORDER BY count DESC`;

    try {
      const response = await fetch(`${ENCORE_API_URL}/analytics/query`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(ENCORE_API_KEY && { Authorization: `Bearer ${ENCORE_API_KEY}` }),
        },
        body: JSON.stringify({
          query,
          team_id: args.teamId,
          project_id: args.projectId,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        return {
          data: null,
          error: `Encore API error: ${response.status} ${errorText}`,
        };
      }

      const result = await response.json();
      return { data: result.data, error: result.error || null };
    } catch (error) {
      return {
        data: null,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});

