# Environment Variables Setup

This document describes the required environment variables for each part of the application.

## Frontend (`apps/web/.env.local`)

```bash
# Convex
# Get this from your Convex dashboard: https://dashboard.convex.dev
NEXT_PUBLIC_CONVEX_URL=

# Clerk Authentication
# Get these from your Clerk dashboard: https://dashboard.clerk.com
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=

# Encore API (for Phase 2)
# Get this from your Encore Cloud dashboard
NEXT_PUBLIC_ENCORE_API_URL=
```

## Convex (`packages/convex/.env.local`)

```bash
# Clerk (for authentication)
CLERK_SECRET_KEY=
CLERK_JWT_ISSUER_DOMAIN=

# Encore API (for Phase 2)
# Get these from your Encore Cloud dashboard
ENCORE_API_URL=https://your-encore-api.encr.app
ENCORE_API_KEY=your-encore-api-key
```

## Encore (`encore-events/.env`)

```bash
# Convex (for API key validation)
CONVEX_URL=https://your-convex-deployment.convex.cloud

# ClickHouse Cloud Connection
# IMPORTANT: Include the port in CLICKHOUSE_HOST (e.g., host:9440)
# For ClickHouse Cloud, use port 9440 for secure native protocol
CLICKHOUSE_HOST=your-host.clickhouse.cloud:9440
CLICKHOUSE_USER=default
CLICKHOUSE_PASSWORD=your-password
CLICKHOUSE_DATABASE=analytics

# Convex Webhook (for real-time updates - optional for Phase 2)
CONVEX_WEBHOOK_URL=https://your-convex-deployment.convex.cloud

# AI Provider (for Phase 3 - AI Insights)
# Choose one:
OPENAI_API_KEY=
# OR
ANTHROPIC_API_KEY=
```

**Note**: See `CLICKHOUSE_SETUP.md` for detailed ClickHouse connection instructions, including how to run database migrations.

## Setup Instructions

1. **Convex**:
   - Navigate to `packages/convex` directory
   - Run `npx convex dev` to initialize and get your `NEXT_PUBLIC_CONVEX_URL`
   - The Convex backend is shared across all apps in the monorepo
2. **Clerk**: Sign up at https://clerk.com and create an application with organizations enabled
3. **ClickHouse**: 
   - Set up ClickHouse Cloud at https://clickhouse.cloud
   - Get connection credentials from your service dashboard
   - Run database migrations (see `CLICKHOUSE_SETUP.md` for details)
   - Set environment variables as shown above
4. **Encore**: Deploy your Encore services to get API URLs
