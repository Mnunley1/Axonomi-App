import { QueryCtx } from "../_generated/server";
import { Id } from "../_generated/dataModel";
import { requireAuthenticatedUser } from "./auth";

/**
 * Check if user has access to team
 */
export async function canAccessTeam(
  ctx: QueryCtx,
  teamId: Id<"teams">
): Promise<boolean> {
  const user = await requireAuthenticatedUser(ctx);

  const teamMember = await ctx.db
    .query("teamMembers")
    .withIndex("by_team_and_user", (q) =>
      q.eq("teamId", teamId).eq("userId", user._id)
    )
    .first();

  return teamMember !== null;
}

/**
 * Get user's teams in organization
 */
export async function getUserTeams(ctx: QueryCtx, organizationId: Id<"organizations">) {
  const user = await requireAuthenticatedUser(ctx);

  // Get all team memberships for this user
  const memberships = await ctx.db
    .query("teamMembers")
    .withIndex("by_user", (q) => q.eq("userId", user._id))
    .collect();

  // Filter teams by organization
  const teamIds = memberships.map((m) => m.teamId);
  const teams = await Promise.all(
    teamIds.map((id) => ctx.db.get(id))
  );

  return teams.filter((team) => team?.organizationId === organizationId);
}

/**
 * Check team permissions
 */
export async function checkTeamPermission(
  ctx: QueryCtx,
  teamId: Id<"teams">,
  permission: keyof {
    canViewAnalytics: boolean;
    canCreateDashboards: boolean;
    canExportData: boolean;
    canManageProjects: boolean;
    canInviteMembers: boolean;
    canViewBilling: boolean;
  }
): Promise<boolean> {
  const user = await requireAuthenticatedUser(ctx);

  // Check if user is team member
  const teamMember = await ctx.db
    .query("teamMembers")
    .withIndex("by_team_and_user", (q) =>
      q.eq("teamId", teamId).eq("userId", user._id)
    )
    .first();

  if (!teamMember) {
    return false;
  }

  // Get team to check permissions
  const team = await ctx.db.get(teamId);
  if (!team) {
    return false;
  }

  return team.permissions[permission];
}

