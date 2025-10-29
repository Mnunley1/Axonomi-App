# Data Analytics Platform MVP

## Tech Stack

- **Frontend**: Vite + React + TypeScript + TailwindCSS
- **Backend Platform**: Convex (real-time subscriptions, user management, dashboards)
- **Event Processing**: Encore.go (high-performance event ingestion and processing)
- **Auth**: Clerk with Organizations
- **Analytics DB**: ClickHouse Cloud
- **Charts**: Recharts (React-native charting library)
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Design System**: Dark mode + light mode, fully mobile responsive

## Project Structure

```
/data-analytics-app/
├── frontend/              # Vite + React dashboard
├── convex/               # Convex backend (user management, dashboards, real-time)
├── encore-events/        # Encore.go event processing service
│   ├── svc/
│   │   ├── events/      # Event ingestion service
│   │   ├── processing/  # Event processing & ClickHouse sync
│   │   ├── analytics/   # Analytics calculations
│   │   └── ai-insights/ # AI-powered insights and anomaly detection
│   └── migrations/      # ClickHouse migrations
├── sdks/
│   └── web/             # JavaScript/TypeScript SDK (MVP only)
├── docs-site/           # Documentation website (not part of MVP)
│   ├── src/            # Docs content and pages
│   ├── public/         # Static assets
│   └── README.md       # Setup instructions
└── package.json         # Monorepo workspace configuration
```

## Implementation Phases

**NOTE:** All three phases (Weeks 1-12) are part of the MVP. This is a comprehensive 12-week plan to build a fully-featured analytics platform with AI-powered insights, collaboration, and advanced analytics capabilities.

### Phase 1: Foundation & Core Platform (Weeks 1-4)

**1. Project Setup**

- Initialize monorepo structure with root `package.json` for workspace management
- Create `frontend/` with Vite + React + TypeScript + TailwindCSS
- Set up Convex backend in `convex/` directory for platform management
- Set up Encore.go project in `encore-events/` for event processing
- Create placeholder `docs-site/` folder for future documentation website
- Configure Clerk Organizations authentication in Convex and Encore
- Set up ClickHouse Cloud connection in Encore services

**2. Convex Schema** (`convex/schema.ts`)

- `organizations` table: clerkOrgId, name, settings, createdAt, updatedAt
- `teams` table: organizationId, name, description, permissions, createdAt
- `teamMembers` table: teamId, userId, role (Owner, Admin, Member), joinedAt
- `projects` table: organizationId, teamId, name, apiKey, settings, createdAt
- `users` table: clerkUserId, email, organizationId, globalRole
- `dashboards` table: projectId, teamId, name, config, isPublic, createdAt
- `apiKeys` table: projectId, teamId, key (hashed), permissions, revokedAt
- `eventMetadata` table: eventId, projectId, eventName, timestamp (for real-time queries)
- `sharedItems` table: itemId, itemType (dashboard/chart), shareToken, permissions (private/view-only/public), createdBy, createdAt, expiresAt, password (hashed, optional)
- `comments` table: itemId, userId, content, parentCommentId, resolved, createdAt, updatedAt

**Encore.go Services** (`encore-events/svc/`)

- `events` service: High-throughput event ingestion API
- `processing` service: Batch processing to ClickHouse
- `analytics` service: Complex analytics calculations
- `ai-insights` service: AI-powered insights and anomaly detection (Phase 3 - MVP)

**3. Authentication System**

- Clerk Organizations configuration in `frontend/` and `convex/`
- Organization-based auth middleware in Convex for protected routes
- Team-based access control with granular permissions
- API key generation and validation with team context
- Organization switcher in frontend UI

**4. Organization & Team Management**

- CRUD operations for organizations and teams in `convex/mutations/`
- Team member invitation and role management
- Project assignment to teams with access control
- API key management with team-level permissions
- Organization settings and billing pages

**5. Basic Dashboard UI** (`frontend/src/`)

- Layout with organization switcher and team selector
- Responsive sidebar navigation (collapsible on mobile) with team-based menu items
- Mobile-first responsive design (mobile, tablet, desktop breakpoints)
- Dark mode + light mode toggle with system preference detection
- Basic metric cards with plain language labels and trend indicators
  - "Total Events: 1.2M (↑ 15% from last week)"
  - "Active Users: 5,234 (↑ 8% from yesterday)"
  - Contextual tooltips explaining each metric
- Smart insights banner showing key changes
- Role selection during onboarding (Marketing, Product, Executive, Support)
- Settings pages for organization, team, and project configuration
- Touch-friendly interactions for mobile devices

**6. ClickHouse Setup**

- Create `events` table schema with MergeTree engine
- Partition by month, ordered by (organization_id, project_id, timestamp, user_id)
- Fields: timestamp, organization_id, project_id, team_id, user_id, session_id, event_name, properties (Map), page_url, referrer, user_agent, ip_address
- Create materialized views for common aggregations with team filtering

### Phase 2: Event Tracking & Analytics (Weeks 5-8)

**7. Web SDK** (`sdks/web/`)

- Core `Analytics` class with `init()`, `track()`, `identify()`, `page()` methods
- **Hybrid auto-tracking capabilities:**
  - Automatic page view tracking (SPA-aware for React Router, Vue Router, etc.)
  - Automatic click tracking with configurable CSS selectors
  - Automatic form submission tracking
  - Automatic JavaScript error tracking
  - Configurable via `autoTrack` options in `init()`
- **Data-attribute support for declarative tracking:**
  - `data-track` for event names
  - `data-track-*` for custom properties
  - Zero-code event tagging for non-technical users
- Automatic session management with localStorage
- Event batching and retry queue for offline support
- TypeScript types for events and configuration
- Build system with Rollup for ESM and UMD bundles
- Team context in event tracking

**8. Event Ingestion Pipeline (Encore.go)**

- Web SDK sends events directly to Encore.go event ingestion API
- Encore `events` service validates API key, organization, team, and project permissions
- High-throughput event processing (100K+ events/second)
- Batch processing to ClickHouse via Encore `processing` service
- Pub/Sub architecture for async event processing
- Convex stores event summaries for real-time dashboard queries
- Encore notifies Convex of new events for real-time updates
- Retry mechanism with exponential backoff for failed syncs

**9. Real-time Analytics Dashboard**

- WebSocket connection using Convex subscriptions with team context
- Live metrics with plain language labels and comparisons
  - "5 users active right now (↑ from 3 an hour ago)"
  - "23 events/second (peak today: 45/sec)"
- Smart insights card showing notable changes in real-time
- Real-time event stream viewer with team-based filtering and plain descriptions
- Auto-refreshing charts (last 24 hours) with team scope and annotations
- Responsive chart layouts that adapt to screen size
- Mobile-optimized chart interactions (touch gestures, tooltips)
- Dark mode optimized chart colors and contrast
- Contextual help tooltips on every metric

**10. Event Analytics Pages**

- Event explorer with search, filters, and team-based access control
- Event timeline visualization with team context
- Top events table with counts and trends (team-scoped)
- Event properties inspector with team permissions

**11. User Analytics**

- User list with search, segmentation, and team-based filtering
- User profile view with event history (team-scoped)
- User journey visualization (path analysis) with team context
- User properties and traits management with team permissions

**12. Funnel Analysis (Encore.go Analytics)**

- Funnel builder UI (drag-drop steps) with team access control
- Encore `analytics` service handles complex funnel calculations
- ClickHouse queries with team filtering via Encore API
- Conversion rate visualization with team context
- Drop-off analysis between steps (team-scoped)
- Time-to-convert metrics with team filtering
- Convex queries Encore analytics API for results

**13. User Segmentation**

- Segment builder with property filters and team-based access
- Dynamic segment calculation with team context
- Segment comparison views with team permissions
- Export segment data with team filtering

**14. Custom Dashboards**

- Dashboard builder with drag-drop widgets and team access control
- Role-based dashboard templates (Marketing, Product, Executive, Support)
- Widget types: metric cards, line charts, bar charts, pie charts, tables
- All widgets show plain language labels and trend indicators
- "What is this?" tooltips on every widget
- Smart suggestions for relevant widgets based on user's role
- Responsive grid layout that adapts to mobile/tablet/desktop
- Touch-friendly drag-drop on mobile devices
- Date range picker with presets ("Last 7 days", "This month", "Last quarter")
- Save and share dashboard configurations with team permissions
- Mobile view optimizations (stacked layouts, simplified interactions)
- Sample dashboards with realistic demo data for new users

**15. Insights Sharing (Phase 2 - Basic)**

- **Shareable Links:**
  - Generate unique shareable URLs for dashboards and individual charts
  - "Share" button on every dashboard and chart
  - Copy link to clipboard functionality
- **Permission Levels:**
  - Private (team only - default)
  - Anyone with link (view-only)
  - View-only access for external users
- **Share Dialog:**
  - Google Docs-style share modal
  - Permission selector (Private / Anyone with link)
  - Copy link button
  - Share via email (simple invite)
- **Public View Page:**
  - Clean, branded view for shared content
  - No login required for "Anyone with link"
  - Responsive design for mobile/desktop
  - Watermark with "Powered by [Your Platform]"
- **Email Sharing:**
  - Share via email with custom message
  - Email includes snapshot preview + link
  - Track email opens (optional)

### Phase 3: Advanced Features (Weeks 9-12)

**16. Insights Sharing & Collaboration (Advanced)**

- **Comments & Annotations:**
  - Comment threads on dashboards and charts
  - @mentions for team members with notifications
  - Resolve/unresolve comment threads
  - Activity feed showing all comments and changes
  - Annotation tools: draw on charts, highlight data points
- **Advanced Sharing Options:**
  - Password-protected links for extra security
  - Expiring links (auto-expire after X days)
  - Custom branded share pages (white-label)
  - Share multiple items at once (bundle charts/dashboards)
- **Slack Integration:**
  - "Share to Slack" button on dashboards and charts
  - Send chart image + link to Slack channels
  - Slack bot for notifications (comments, anomalies, insights)
  - Slash commands (/analytics) for quick access
  - Unfurl shared links in Slack automatically
- **Advanced Email Features:**
  - Scheduled reports via email (daily, weekly, monthly)
  - Custom email templates
  - Distribution lists for reports
  - Email analytics (opens, clicks)
- **Collaboration Features:**
  - Activity log (who viewed/edited/commented)
  - Real-time presence indicators ("John is viewing this")
  - Version history for dashboards (restore previous versions)
  - Collaborative editing (multiple users editing same dashboard)
- **Access Management:**
  - Detailed access analytics (who accessed what, when)
  - Revoke access to specific links
  - Bulk share management (see all shared items)
  - Access expiration notifications

**17. Cohort Analysis (Encore.go Analytics)**

- Cohort creation by date/event with team-based access
- Encore `analytics` service handles complex cohort calculations
- Retention matrix visualization with team context
- Day 0, 1, 7, 30 retention calculations (team-scoped) via ClickHouse
- Cohort comparison and trends with team filtering
- Results cached in Encore for performance

**18. ClickHouse Query Optimization (Encore.go)**

- Materialized views for common metrics with team partitioning
- Pre-aggregated tables for performance with team context
- Query caching layer in Encore with team-based cache keys
- Connection pooling in Encore for ClickHouse
- Indexes on frequently filtered columns including team_id and project_id

**19. Data Export (Encore.go)**

- Encore `exports` service handles background data export jobs
- CSV export for any query result with team-based access control
- JSON export for API integration with team context
- Scheduled exports via email with team permissions
- Export history and management stored in Convex with team filtering
- Large file processing handled by Encore background jobs

**20. Alerting System**

- Alert rules configuration (threshold, anomaly detection) with team context
- Alert channels: email, Slack webhook with team-based notifications
- Alert history and acknowledgment with team access
- Scheduled reports with team-based data access

**21. A/B Testing Framework**

- Experiment creation and management with team access control
- Variant assignment in SDKs with team context
- Statistical significance calculation with team filtering
- Experiment results dashboard with team-based access

**22. Advanced Visualizations**

- Heatmaps for user behavior with team context
- Sankey diagrams for user flows with team filtering
- Geographic maps for user distribution with team access
- Custom chart builder with query editor and team permissions

**23. White-label Options**

- Custom branding per organization and team
- Embeddable dashboard widgets (iframe) with team-based access
- Public dashboard sharing with custom domains and team context
- API for external integrations with team-level permissions

**24. Performance & Monitoring**

- Error tracking and logging with team context
- Query performance monitoring with team-based metrics
- Rate limiting per API key with team-level quotas
- Usage analytics and billing meters with organization/team breakdown

**25. AI Co-Pilot Insights Engine**

- **AI-Powered Insights Card on Dashboard**

  - Shows 3-5 automated insights refreshed daily
  - Plain English explanations with suggested actions
  - Examples:
    - "Sign-ups increased 45% on mobile this week → Mobile traffic grew 50%, driving most new users. Action: Optimize mobile onboarding flow"
    - "Checkout abandonment up 15% → Average load time increased to 3.2s. Action: Investigate payment page performance"
  - Role-specific insights (Marketing, Product, Executive, Support)
  - Insights cached and pre-generated for fast loading

- **"Ask AI" Contextual Assistant**

  - AI button on every chart, metric, and dashboard widget
  - Contextual explanations: "Why did this change?" "What should I do?"
  - Interactive Q&A about data trends and patterns
  - Examples:
    - "Explain why conversion rate dropped this week"
    - "What's causing the spike in mobile traffic?"
    - "Suggest optimizations for our checkout funnel"
  - Real-time AI responses using OpenAI GPT-4 or Claude API

- **AI-Powered Anomaly Detection**

  - Automatically detect unusual patterns in real-time
  - AI explains possible root causes and correlations
  - Proactive alerts when anomalies detected
  - Examples:
    - "Unusual spike: 3x normal traffic at 2 PM. Likely cause: viral social media post"
    - "Drop alert: Conversions down 30% today. Correlated with payment gateway slowdown"
  - Suggested investigation steps and actions

- **Weekly AI Digest Emails**

  - Top insights from the week in plain language
  - Personalized by user role and team access
  - Includes: key changes, trends, anomalies, and recommended actions
  - Automatic generation and delivery via email

- **Technical Implementation (Encore AI Service)**
  - New Encore `ai-insights` service with OpenAI/Claude API integration
  - Scheduled jobs for daily insight generation and caching
  - Real-time API for "Ask AI" queries
  - Token usage tracking and rate limiting per organization
  - Cost management: estimated $50-500/month per 1000 users
  - Context window: metrics + event data + team/project metadata
  - Prompt engineering for analytics-specific insights
  - Response caching for common queries

## Design System & Styling

### Core Design Principles

1. **Mobile-First Responsive Design**

   - Design for mobile (320px+) first, then scale up
   - Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px), 2xl (1536px)
   - Touch-friendly interactions (44px minimum touch targets)
   - Collapsible navigation on mobile
   - Stacked layouts on small screens

2. **Dark Mode + Light Mode**

   - Dark mode as primary experience (common for analytics tools)
   - Light mode fully supported
   - System preference detection on first load
   - Persistent user preference storage
   - Theme toggle accessible from all pages

3. **Accessibility**

   - WCAG 2.1 AA compliance
   - Keyboard navigation support
   - Screen reader optimized
   - Color contrast ratios: 4.5:1 for text, 3:1 for large text
   - Focus indicators on all interactive elements

4. **Analytics for Everyone (Non-Technical Focus)**
   - Plain language explanations for all metrics
   - Visual indicators (up/down arrows, colors) for trends
   - Context-aware tooltips explaining what each metric means
   - Natural language insights ("Your conversion rate increased by 15% this week")
   - Role-based dashboard templates (Marketing, Product, Executive, Support)
   - No SQL or complex queries required
   - AI-powered insights and recommendations
   - Automated anomaly detection with plain English explanations

### Color System (OKLCH)

Using OKLCH color space for perceptual uniformity and better dark mode support:

```css
/* Light Mode */
--primary: oklch(0.6053 0.2163 257.1603)        /* Purple/Blue primary */
--secondary: oklch(0.8177 0.1556 168.1979)      /* Teal secondary */
--destructive: oklch(0.6368 0.2078 25.3259)     /* Red for errors */
--muted: oklch(0.9671 0.0029 264.5420)          /* Light gray */
--accent: oklch(0.9671 0.0029 264.5420)         /* Accent color */

/* Dark Mode */
--background: oklch(0.1294 0.0273 261.6711)     /* Dark background */
--foreground: oklch(0.9843 0.0017 247.8393)     /* Light text */
--muted: oklch(0.2784 0.0296 256.8480)          /* Dark gray */

/* Chart Colors */
--chart-1: oklch(0.6053 0.2163 257.1603)        /* Purple */
--chart-2: oklch(0.8177 0.1556 168.1979)        /* Teal */
--chart-3: oklch(0.7076 0.1788 351.4486)        /* Pink */
--chart-4: oklch(0.7509 0.1790 58.3985)         /* Yellow */
--chart-5: oklch(0.5876 0.2217 303.0692)        /* Magenta */

/* Sidebar */
--sidebar: oklch(0.9683 0.0014 286.3748)        /* Light sidebar */
--sidebar (dark): oklch(0.2077 0.0145 264.1874) /* Dark sidebar */
```

### Typography

- **Primary Font**: Open Sans (clean, modern, readable)
- **Serif Font**: Lora (for headings, elegance)
- **Monospace Font**: JetBrains Mono (for data, code, metrics)
- **Scale**: 12px, 14px, 16px, 18px, 20px, 24px, 30px, 36px, 48px
- **Line Heights**: Optimized for readability (1.5 for body, 1.2 for headings)

### Design Tokens

- **Radius**: 0.5rem (8px) with variants (sm: 4px, md: 6px, lg: 8px, xl: 12px)
- **Shadows**: Layered shadow system for depth (2xs to 2xl)
- **Spacing**: 0.25rem (4px) base unit with consistent scale
- **Shadow Opacity**: Light mode: 0.05, Dark mode: 0.30

### Component Library

**shadcn/ui Components:**

- Button, Input, Select, Dialog, Dropdown Menu
- Tabs, Accordion, Toast, Alert
- Sheet (mobile drawer), Command (search)
- Calendar, Date Picker, Popover

**Custom Components:**

- MetricCard (with sparklines, trend indicators, plain language labels)
- ChartContainer (responsive wrapper with contextual tooltips)
- DataTable (with sorting, filtering, pagination, plain column headers)
- DashboardGrid (responsive grid layout)
- EventList (real-time event stream with plain descriptions)
- InsightCard (auto-generated insights in plain English)
- TrendIndicator (visual arrows with percentage changes)
- HelpTooltip (contextual help on every metric)
- ComparisonBadge ("vs last week", "vs yesterday")
- EmptyState (helpful illustrations with next steps)
- AIInsightsCard (AI-powered insights dashboard widget - Phase 3 MVP)
- AskAIButton (contextual AI assistant trigger - Phase 3 MVP)
- AIResponsePanel (chat-like AI response display - Phase 3 MVP)
- AnomalyAlert (AI-detected anomaly notifications - Phase 3 MVP)
- ShareDialog (Google Docs-style share modal - Phase 2 MVP)
- ShareButton (share trigger on dashboards/charts - Phase 2 MVP)
- PublicViewPage (clean branded view for shared content - Phase 2 MVP)
- CommentThread (comment display and management - Phase 3 MVP)
- AnnotationCanvas (draw/highlight on charts - Phase 3 MVP)

### Responsive Layout

**Desktop (1024px+):**

- Sidebar navigation (240px fixed)
- Main content area (fluid)
- Optional right panel for filters (320px)

**Tablet (768px - 1023px):**

- Collapsible sidebar (toggleable)
- Full-width content area
- Bottom sheet for filters

**Mobile (< 768px):**

- Bottom navigation bar (fixed)
- Full-width content
- Stacked layouts
- Slide-out drawer for navigation
- Simplified chart views

### Dark Mode Implementation

Using OKLCH color space for smooth dark mode transitions:

```css
:root {
  --background: oklch(1 0 0); /* Pure white */
  --foreground: oklch(0.1294 0.0273 261.6711); /* Dark blue-gray */
  --card: oklch(1 0 0);
  --border: oklch(0.9278 0.0058 264.5314); /* Light border */
  --shadow-opacity: 0.05; /* Subtle shadows */
}

.dark {
  --background: oklch(0.1294 0.0273 261.6711); /* Dark blue-gray */
  --foreground: oklch(0.9843 0.0017 247.8393); /* Near white */
  --card: oklch(0.1294 0.0273 261.6711);
  --border: oklch(0.2784 0.0296 256.848); /* Dark border */
  --shadow-opacity: 0.3; /* Stronger shadows */
}
```

**Implementation Notes:**

- OKLCH provides perceptually uniform color transitions
- Theme switcher component in top bar
- System preference detection on first load
- Persistent theme storage in localStorage
- Smooth transitions between themes (200ms)

### Animation Strategy

- **Page Transitions**: 200ms ease-out
- **Chart Animations**: 800ms ease-in-out
- **Micro-interactions**: 150ms ease-out
- **Respect prefers-reduced-motion**

### Mobile Optimizations

- Touch gestures for charts (pinch to zoom, swipe to navigate)
- Sticky headers on scroll
- Pull-to-refresh for data updates
- Bottom sheets for modals on mobile
- Optimized chart rendering for mobile performance
- Lazy loading for images and heavy components

### User-Friendly Analytics Features

**1. Plain Language Metrics**

```typescript
// Instead of: "DAU/MAU Ratio"
// Show: "Daily Active Users: 1,234 (↑ 12% from last week)"

// Instead of: "Retention Cohort D7"
// Show: "7 out of 10 users came back within a week"
```

**2. Contextual Help System**

- Hover tooltips on every metric with plain English explanation
- "What is this?" info icons next to technical terms
- Inline examples showing how to interpret the data
- Video tutorials embedded in the dashboard
- Suggested actions based on the data

**3. Smart Insights Engine**

```typescript
// Auto-generated insights shown prominently:
-"Your sign-ups increased 45% on mobile this week" -
  "Weekend traffic is 2x higher than weekdays" -
  "Checkout abandonment spiked on Tuesday - investigate?" -
  "Your best performing feature is X with Y engagement";
```

**4. Role-Based Dashboard Templates**

**Marketing Role:**

- Campaign performance (clicks, conversions, ROI)
- Traffic sources and attribution
- Content engagement metrics
- Lead generation funnel

**Product Role:**

- Feature adoption rates
- User engagement and retention
- Funnel drop-off points
- A/B test results

**Executive Role:**

- High-level KPIs (revenue, users, growth)
- Trend comparisons (MoM, YoY)
- Goal tracking and progress
- Executive summaries

**Support Role:**

- User issues and error rates
- Response time metrics
- Customer satisfaction trends
- Common pain points

**5. Visual Indicators**

- ✅ Green up arrows for positive trends
- ❌ Red down arrows for negative trends
- ⚠️ Warning icons for anomalies
- 📈 Sparklines for quick trend visualization
- 🎯 Goal progress bars
- 🔥 "Hot" badges for significant changes

**6. Natural Language Query (Future)**

```typescript
// User types: "Show me sign-ups last month"
// System shows: Sign-ups chart filtered to last month

// User types: "What caused the drop in conversions?"
// System shows: Funnel analysis with drop-off points highlighted
```

**7. Automated Reports**

- Daily/weekly email summaries in plain English
- Key changes highlighted automatically
- No configuration required - smart defaults
- Personalized based on user's role

**8. Comparison Views**

```typescript
// Always show comparisons for context:
"1,234 users" → "1,234 users (+12% vs last week)"
"5 min avg session" → "5 min (+30 sec vs yesterday)"
```

**9. Guided Analytics**

- Onboarding wizard for first-time users
- "Start here" callouts for each section
- Suggested questions to explore
- Sample dashboards with real-looking data

**10. Error-Friendly Design**

- Never show empty states without explanation
- "No data yet? Here's how to get started"
- Clear error messages with actionable next steps
- Helpful illustrations for empty states

## Key Implementation Details

### Architecture Overview

```
SDKs → Encore.go Event API → ClickHouse
                         ↓
                    Convex (event summaries)
                         ↓
Frontend ← Convex Subscriptions (real-time)
Frontend → Convex Actions → Encore Analytics API → ClickHouse
```

### Data Flow

1. **Event Ingestion**: SDKs → Encore event API (high-throughput)
2. **Event Processing**: Encore → ClickHouse (batch insert)
3. **Real-time Summaries**: Encore → Convex (event metadata)
4. **Analytics Queries**: Frontend → Convex → Encore → ClickHouse
5. **Real-time Updates**: Convex subscriptions → Frontend

### Event Schema

```typescript
interface Event {
  timestamp: number;
  organizationId: string;
  projectId: string;
  teamId: string;
  userId?: string;
  sessionId: string;
  eventName: string;
  properties: Record<string, any>;
  page: {
    url: string;
    referrer: string;
    title: string;
  };
  device: {
    userAgent: string;
    ip: string;
  };
}
```

### Team Permission System

```typescript
interface TeamPermissions {
  canViewAnalytics: boolean;
  canCreateDashboards: boolean;
  canExportData: boolean;
  canManageProjects: boolean;
  canInviteMembers: boolean;
  canViewBilling: boolean;
  dataAccessScope: "all" | "team" | "project"; // What data they can see
  allowedProjects?: string[]; // Specific project IDs if dataAccessScope is 'project'
}
```

### Data Access Control Strategy

1. **Organization Level**: Users belong to organizations via Clerk
2. **Team Level**: Teams are created within organizations with specific permissions
3. **Project Level**: Projects are assigned to teams with access control
4. **Data Level**: All analytics queries filtered by team permissions and data access scope
5. **API Level**: SDK events tagged with organization, team, and project context
6. **Service Level**: Encore validates API keys and team permissions before processing

### File Organization

**Convex (Platform Management):**

- `convex/schema.ts` - Organizations, teams, projects, users, dashboards
- `convex/queries/` - Real-time dashboard queries, user management
- `convex/mutations/` - CRUD operations for platform entities
- `convex/actions/` - Calls to Encore services for analytics
- `convex/lib/` - Auth helpers, team validators, permission checks

**Encore.go (Event Processing):**

- `encore-events/svc/events/` - Event ingestion API, validation
- `encore-events/svc/processing/` - ClickHouse batch processing
- `encore-events/svc/analytics/` - Complex analytics calculations
- `encore-events/migrations/` - ClickHouse schema migrations

**Frontend:**

- `frontend/src/pages/` - Route components with team context
- `frontend/src/components/` - Reusable UI components
- `frontend/src/hooks/` - Custom React hooks (useTeam, useOrganization, useAnalytics)

## Dependencies

**Frontend:**

- vite, react, react-dom, react-router-dom
- @clerk/clerk-react (with organizations)
- convex (client)
- tailwindcss v4, tailwindcss-animate, postcss, autoprefixer
- shadcn/ui (Radix UI primitives)
- @radix-ui/react-\* (Dialog, Dropdown, Select, etc.)
- recharts (responsive charts with OKLCH color support)
- framer-motion (animations and transitions)
- lucide-react (icons)
- date-fns (date utilities)
- zod (validation)
- clsx, tailwind-merge (className utilities)
- next-themes (dark mode management)

**Fonts:**

- Open Sans (primary UI font)
- Lora (serif for headings)
- JetBrains Mono (monospace for data/code)

**Backend (Convex):**

- convex
- @clerk/clerk-sdk-node (with organizations)

**Backend (Encore.go):**

- encore.dev/storage/sqldb (ClickHouse)
- encore.dev/pubsub (event processing)
- encore.dev/cache (query caching)
- github.com/clerk/clerk-sdk-go (authentication)
- github.com/ClickHouse/clickhouse-go/v2
- OpenAI Go SDK or Anthropic Claude Go SDK (AI insights - Phase 3 MVP)

**SDKs:**

- TypeScript, Rollup (web SDK - MVP only)

## Environment Variables

```
# Frontend (.env)
VITE_CONVEX_URL=
VITE_CLERK_PUBLISHABLE_KEY=
VITE_ENCORE_API_URL=

# Convex (.env.local)
CLERK_SECRET_KEY=
ENCORE_API_URL=
ENCORE_API_KEY=

# Encore (.env)
CLERK_SECRET_KEY=
CLICKHOUSE_HOST=
CLICKHOUSE_USER=
CLICKHOUSE_PASSWORD=
CLICKHOUSE_DATABASE=
CONVEX_WEBHOOK_URL=
OPENAI_API_KEY=           # For AI insights (Phase 3 - MVP)
# OR
ANTHROPIC_API_KEY=        # Alternative AI provider (Phase 3 - MVP)
```

## Deployment

- Frontend: Vercel or Netlify
- Platform Backend: Convex Cloud (npx convex deploy)
- Event Processing: Encore Cloud (encore deploy)
- ClickHouse: ClickHouse Cloud managed service
- SDKs: npm registry for web SDK only

## Success Criteria

**Performance:**

- Successfully track events from web SDK with team context (MVP)
- Event ingestion handles 100K+ events/second via Encore
- Real-time dashboard updates within 1 second with team-based filtering
- ClickHouse queries return in <500ms with team access control via Encore

**Functionality:**

- Complete authentication and authorization flow with Clerk Organizations
- Team-based data access control working across all features
- All three phases (Foundation, Analytics, Advanced Features) fully functional with multi-tenant architecture
- Seamless integration between Convex and Encore services
- AI-powered insights and collaboration features working end-to-end

**Design & UX:**

- Fully responsive on mobile (320px+), tablet (768px+), and desktop (1024px+)
- Dark mode and light mode both fully functional
- Theme persists across sessions
- All interactive elements have 44px minimum touch targets on mobile
- Charts are touch-friendly with pinch-to-zoom and swipe gestures
- Navigation works seamlessly on mobile (bottom nav/drawer)
- WCAG 2.1 AA accessibility compliance
- Smooth animations and transitions (respecting prefers-reduced-motion)

**User-Friendly Analytics:**

- All metrics have plain language labels (no jargon)
- Contextual tooltips on every metric explaining what it means
- Trend indicators (arrows, colors) on all metrics
- Comparison views always shown ("vs last week", "vs yesterday")
- Automated insights displayed in plain English
- Role-based dashboard templates for different user types
- Anomaly detection with plain language explanations
- Zero empty states without helpful guidance
- No SQL or complex queries required for any feature
- Onboarding wizard guides new users to their first insights

## Updated To-dos

- [ ] Initialize monorepo with root package.json, frontend (Vite+React), convex, encore-events, sdks, docs-site directories
- [ ] Set up frontend with TailwindCSS, shadcn/ui, dark mode, responsive breakpoints, and design tokens
- [ ] Set up Convex backend with organization/team schema, configure Clerk Organizations authentication
- [ ] Set up Encore.go project for event processing with services structure
- [ ] Create ClickHouse migrations in Encore for events table with organization/team partitioning and indexes
- [ ] Implement Clerk Organizations auth in frontend, Convex, and Encore with team-based access control
- [ ] Build organization/team CRUD operations, member management, project assignment in Convex and frontend UI
- [ ] Create frontend layout with organization switcher, team selector, and team-based navigation
- [ ] Build user-friendly UI components (MetricCard with trends, InsightCard, HelpTooltip, TrendIndicator, ComparisonBadge)
- [ ] Implement role-based dashboard templates (Marketing, Product, Executive, Support)
- [ ] Create contextual help system with tooltips for every metric
- [ ] Build onboarding wizard with role selection and sample dashboards
- [ ] Build Encore event ingestion service with high-throughput API and API key validation
- [ ] Implement Encore processing service for batch ClickHouse inserts with Pub/Sub
- [ ] Create Encore analytics service for complex ClickHouse queries (cohorts, funnels, segments)
- [ ] Build web SDK with auto-tracking (page views, clicks, forms, errors), data-attribute support, manual tracking API, session management, and offline queue
- [ ] Implement Convex-Encore integration for event summaries and real-time updates
- [ ] Build real-time analytics dashboard with Convex subscriptions and Encore API calls for analytics
- [ ] Create event explorer, timeline, and properties inspector with team access control
- [ ] Build user analytics pages with team-based profiles, journey visualization via Encore analytics
- [ ] Implement funnel builder UI calling Encore analytics service for calculations
- [ ] Create segment builder with team-based property filters calling Encore for dynamic calculations
- [ ] Build dashboard builder with team-based drag-drop widgets querying Encore for data
- [ ] (Phase 2) Implement shareable links for dashboards and charts with unique URL generation
- [ ] (Phase 2) Create ShareDialog component with Google Docs-style UI and permission selector
- [ ] (Phase 2) Build public view page for shared content with responsive design and branding
- [ ] (Phase 2) Add share via email functionality with custom message and preview snapshot
- [ ] (Phase 2) Create Convex schema tables for sharedItems tracking and access management
- [ ] Implement cohort creation and retention matrix via Encore analytics service
- [ ] Create ClickHouse materialized views in Encore with team partitioning and implement caching
- [ ] Add CSV/JSON export functionality via Encore exports service with team-based access control
- [ ] Build alert rules configuration with team context and notification channels
- [ ] Create A/B testing framework with team-based variant assignment and Encore analytics
- [ ] Add heatmaps, Sankey diagrams, geo maps, and custom chart builder querying Encore
- [ ] Implement organization/team custom branding, embeddable widgets, and public dashboard sharing
- [ ] (Phase 3) Implement comment threads on dashboards and charts with @mentions
- [ ] (Phase 3) Build annotation canvas for drawing/highlighting on charts
- [ ] (Phase 3) Add Slack integration with "Share to Slack" button and bot notifications
- [ ] (Phase 3) Implement password-protected and expiring shareable links
- [ ] (Phase 3) Create activity log and access analytics for shared items
- [ ] (Phase 3) Build scheduled reports delivery system via email with custom templates
- [ ] Build Encore ai-insights service with OpenAI/Claude API integration
- [ ] Implement AI-powered insights card on dashboard with daily automated insights generation
- [ ] Create "Ask AI" button component on all charts/metrics with real-time AI query handling
- [ ] Build AI-powered anomaly detection with automatic alerts and root cause analysis
- [ ] Implement weekly AI digest email system personalized by user role and team access
- [ ] Add token usage tracking, rate limiting, and cost management for AI features
- [ ] Create AI response caching layer for common queries and improved performance
- [ ] Build frontend UI components: AIInsightsCard, AskAIButton, AIResponsePanel, AnomalyAlert
- [ ] Add error tracking, query performance monitoring in both Convex and Encore, team-based rate limiting
