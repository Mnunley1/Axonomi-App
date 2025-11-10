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
ENCORE_API_URL=
ENCORE_API_KEY=
```

## Encore (`encore-events/.env`)

```bash
# Clerk (for API key validation - if needed)
CLERK_SECRET_KEY=

# ClickHouse Cloud Connection
CLICKHOUSE_HOST=
CLICKHOUSE_USER=
CLICKHOUSE_PASSWORD=
CLICKHOUSE_DATABASE=

# Convex Webhook (for real-time updates)
CONVEX_WEBHOOK_URL=

# AI Provider (for Phase 3 - AI Insights)
# Choose one:
OPENAI_API_KEY=
# OR
ANTHROPIC_API_KEY=
```

## Setup Instructions

1. **Convex**:
   - Navigate to `packages/convex` directory
   - Run `npx convex dev` to initialize and get your `NEXT_PUBLIC_CONVEX_URL`
   - The Convex backend is shared across all apps in the monorepo
2. **Clerk**: Sign up at https://clerk.com and create an application with organizations enabled
3. **ClickHouse**: Set up ClickHouse Cloud and get connection credentials
4. **Encore**: Deploy your Encore services to get API URLs
