-- ClickHouse materialized views for common aggregations
-- These views pre-aggregate data for faster queries with team filtering

-- Daily event counts by organization, project, and team
CREATE MATERIALIZED VIEW IF NOT EXISTS daily_event_counts
ENGINE = SummingMergeTree()
PARTITION BY toYYYYMM(date)
ORDER BY (organization_id, project_id, team_id, date, event_name)
AS SELECT
    toDate(timestamp) as date,
    organization_id,
    project_id,
    team_id,
    event_name,
    count() as event_count,
    uniq(user_id) as unique_users,
    uniq(session_id) as unique_sessions
FROM events
GROUP BY date, organization_id, project_id, team_id, event_name;

-- Hourly event counts for real-time analytics
CREATE MATERIALIZED VIEW IF NOT EXISTS hourly_event_counts
ENGINE = SummingMergeTree()
PARTITION BY toYYYYMM(hour)
ORDER BY (organization_id, project_id, team_id, hour, event_name)
AS SELECT
    toStartOfHour(timestamp) as hour,
    organization_id,
    project_id,
    team_id,
    event_name,
    count() as event_count,
    uniq(user_id) as unique_users,
    uniq(session_id) as unique_sessions
FROM events
GROUP BY hour, organization_id, project_id, team_id, event_name;

-- User activity summary by organization and team
CREATE MATERIALIZED VIEW IF NOT EXISTS user_activity_summary
ENGINE = ReplacingMergeTree()
PARTITION BY toYYYYMM(last_seen)
ORDER BY (organization_id, project_id, team_id, user_id)
AS SELECT
    organization_id,
    project_id,
    team_id,
    user_id,
    min(timestamp) as first_seen,
    max(timestamp) as last_seen,
    count() as total_events,
    uniq(session_id) as total_sessions,
    uniq(event_name) as unique_event_types
FROM events
WHERE user_id != ''
GROUP BY organization_id, project_id, team_id, user_id;

-- Top events by organization and team (for dashboard widgets)
CREATE MATERIALIZED VIEW IF NOT EXISTS top_events
ENGINE = SummingMergeTree()
PARTITION BY toYYYYMM(date)
ORDER BY (organization_id, project_id, team_id, date, event_count DESC)
AS SELECT
    toDate(timestamp) as date,
    organization_id,
    project_id,
    team_id,
    event_name,
    count() as event_count
FROM events
GROUP BY date, organization_id, project_id, team_id, event_name;

-- Session summary by organization and team
CREATE MATERIALIZED VIEW IF NOT EXISTS session_summary
ENGINE = ReplacingMergeTree()
PARTITION BY toYYYYMM(date)
ORDER BY (organization_id, project_id, team_id, session_id, date)
AS SELECT
    toDate(timestamp) as date,
    organization_id,
    project_id,
    team_id,
    session_id,
    user_id,
    min(timestamp) as session_start,
    max(timestamp) as session_end,
    count() as event_count,
    uniq(event_name) as unique_events,
    argMax(page_url, timestamp) as last_page_url
FROM events
GROUP BY date, organization_id, project_id, team_id, session_id, user_id;

