# Convex Backend

This package contains the Convex backend for the analytics platform.

## Setup

1. **Initialize Convex:**
   ```bash
   cd packages/convex
   npx convex dev
   ```

2. **Get your Convex URL:**
   After initialization, Convex will provide a URL. Add it to your `.env.local`:
   ```
   NEXT_PUBLIC_CONVEX_URL=<your-convex-url>
   ```

3. **Configure Clerk Authentication:**
   Add your Clerk JWT issuer domain to `auth.config.ts` or set it via environment variable:
   ```
   CLERK_JWT_ISSUER_DOMAIN=<your-clerk-domain>
   ```

## Important Notes

- The `_generated` folder is created automatically when you run `npx convex dev`
- Placeholder files in `_generated` are temporary and will be replaced with actual Convex-generated code
- The app will not work with Convex queries until Convex is initialized
- All queries, mutations, and actions are defined in their respective directories

## Structure

- `schema.ts` - Database schema definitions
- `queries/` - Query functions (read-only)
- `mutations/` - Mutation functions (write operations)
- `actions/` - Action functions (external API calls)
- `lib/` - Shared utilities (auth, permissions, etc.)

