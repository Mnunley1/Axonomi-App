# Encore Events Service

High-performance event ingestion and processing service for the analytics platform.

## Overview

This Encore.go service handles:
- **Event Ingestion**: High-throughput API for receiving events from SDKs
- **Event Processing**: Batch processing and insertion to ClickHouse
- **Analytics**: Complex analytics calculations and queries
- **AI Insights**: AI-powered insights and anomaly detection (Phase 3)

## Architecture

```
SDKs → Events Service → Pub/Sub → Processing Service → ClickHouse
                                    ↓
                              Convex (event metadata)
```

## Services

### Events Service (`svc/events/`)

High-throughput event ingestion API that:
- Validates API keys and permissions
- Validates event structure
- Publishes events to Pub/Sub for async processing
- Returns immediate acknowledgment

### Processing Service (`svc/processing/`)

Batch processing service that:
- Subscribes to event Pub/Sub topic
- Batches events in memory
- Inserts batches to ClickHouse
- Notifies Convex of new events for real-time updates

### Analytics Service (`svc/analytics/`)

Complex analytics calculations:
- Funnel analysis
- Cohort analysis
- Retention calculations
- User segmentation queries
- All queries respect team-based access control

## ClickHouse Setup

### Database Schema

The ClickHouse database uses:
- **Events Table**: Main table for storing all events
- **Materialized Views**: Pre-aggregated views for common queries

### Running Migrations

1. Connect to your ClickHouse instance
2. Run migrations in order:
   ```bash
   clickhouse-client < migrations/001_events_table.sql
   clickhouse-client < migrations/002_materialized_views.sql
   ```

### Environment Variables

Set these in your Encore environment:

```bash
# ClickHouse Connection
CLICKHOUSE_HOST=your-clickhouse-host.clickhouse.cloud
CLICKHOUSE_USER=default
CLICKHOUSE_PASSWORD=your-password
CLICKHOUSE_DATABASE=analytics

# Convex Webhook (for real-time updates)
CONVEX_WEBHOOK_URL=https://your-convex-deployment.convex.cloud

# Convex (for API key validation)
CONVEX_URL=https://your-convex-deployment.convex.cloud
```

## Development

### Running Locally

```bash
# Start Encore dev server
encore run

# The service will be available at:
# - Events API: http://localhost:4000/events/ingest
# - Analytics API: http://localhost:4000/analytics/query
```

### Testing

```bash
# Run tests
encore test ./...
```

## Deployment

Deploy to Encore Cloud:

```bash
encore deploy
```

## API Endpoints

### Events Service

- `POST /events/track` - Ingest a single event from SDKs
  - Request body: `TrackRequest` with `api_key`, `event_name`, `properties`, etc.
  - Validates API key via Convex
  - Validates organization, project, and team permissions
  - Returns immediate acknowledgment with `event_id`

- `POST /events/batch` - Ingest multiple events in a batch
  - Request body: Array of `TrackRequest` objects
  - All events must use the same API key
  - Returns success/error status

### Analytics Service

- `POST /analytics/query` - Execute custom analytics queries
  - Request body: `QueryRequest` with `query` (SQL), `params`, `team_id`, `project_id`
  - Automatically adds team-based filtering
  - Returns query results as JSON

- `POST /analytics/funnel` - Calculate funnel conversion metrics
  - Request body: `FunnelRequest` with `steps`, `date_range`, `team_id`, `project_id`
  - Returns funnel step results with conversion rates and drop-offs

## Performance

- **Event Ingestion**: 100K+ events/second
- **Query Performance**: <500ms for common queries
- **Batch Processing**: Configurable batch size and time thresholds

## Team-Based Access Control

All queries respect team-based access control:
- Events are filtered by `team_id`
- Materialized views include `team_id` in ordering
- Analytics queries require team context

