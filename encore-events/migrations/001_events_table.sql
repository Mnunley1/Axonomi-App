-- ClickHouse events table migration
-- Partitions by month, ordered by (organization_id, project_id, timestamp, user_id)

CREATE TABLE IF NOT EXISTS events (
    timestamp DateTime64(3) NOT NULL,
    organization_id String NOT NULL,
    project_id String NOT NULL,
    team_id String NOT NULL,
    user_id String,
    session_id String NOT NULL,
    event_name String NOT NULL,
    properties Map(String, String),
    page_url String,
    referrer String,
    user_agent String,
    ip_address String,
    -- Indexed columns for fast queries
    INDEX idx_organization_id organization_id TYPE bloom_filter(0.01) GRANULARITY 1,
    INDEX idx_project_id project_id TYPE bloom_filter(0.01) GRANULARITY 1,
    INDEX idx_team_id team_id TYPE bloom_filter(0.01) GRANULARITY 1,
    INDEX idx_event_name event_name TYPE bloom_filter(0.01) GRANULARITY 1,
    INDEX idx_timestamp timestamp TYPE minmax GRANULARITY 3
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (organization_id, project_id, timestamp, user_id)
SETTINGS index_granularity = 8192;

