import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";

const http = httpRouter();

/**
 * Webhook endpoint for Encore to notify Convex of new events
 */
http.route({
  path: "/webhooks/encore/events",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await request.json();

    // Validate webhook (in production, add signature verification)
    if (!body.events || !Array.isArray(body.events)) {
      return new Response("Invalid request body", { status: 400 });
    }

    // Convert Encore events to Convex event metadata format
    // Note: IDs from Encore should match Convex ID format
    const events = body.events.map((event: any) => {
      // Validate required fields
      if (!event.project_id || !event.team_id || !event.organization_id) {
        throw new Error("Missing required fields: project_id, team_id, or organization_id");
      }

      return {
        eventId: event.event_id || event.eventId || `evt_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`,
        projectId: event.project_id as any, // Convex will validate the ID format
        eventName: event.event_name || event.eventName || "unknown",
        timestamp: event.timestamp || Math.floor(Date.now() / 1000),
        organizationId: event.organization_id as any,
        teamId: event.team_id as any,
      };
    });

    // Store event metadata in batch
    await ctx.runMutation(api.mutations.eventMetadata.createBatch, {
      events,
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }),
});

export default http;

