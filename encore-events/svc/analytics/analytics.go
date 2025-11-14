package analytics

import (
	"context"
	"encore-events/lib/clickhouse"
	"encore.dev/rpc"
	"fmt"
	"time"
)

type QueryRequest struct {
	Query    string                 `json:"query"`
	Params   map[string]interface{} `json:"params"`
	TeamID   string                 `json:"team_id"`
	ProjectID string                `json:"project_id,omitempty"`
}

type QueryResponse struct {
	Data  interface{} `json:"data"`
	Error string     `json:"error,omitempty"`
}

// Query performs analytics queries on ClickHouse data
//
//encore:api public method=POST path=/analytics/query
func Query(ctx context.Context, req *QueryRequest) (*QueryResponse, error) {
	// TODO: Validate team access via Convex (Phase 2 - add when Convex integration is ready)
	// For now, we'll trust the team_id in the request

	// Get ClickHouse client
	client, err := clickhouse.NewClient(ctx)
	if err != nil {
		return &QueryResponse{
			Error: fmt.Sprintf("Failed to connect to ClickHouse: %v", err),
		}, nil
	}
	defer client.Close()

	// Build query with team filtering
	// For now, we'll support basic queries with team_id filtering
	// In production, this should use a query builder or prepared statements
	query := req.Query
	
	// Add team_id filter if not already present
	// This is a simple implementation - in production, use proper SQL parsing
	if req.TeamID != "" {
		// Basic check - if query doesn't already filter by team_id, add it
		// This is a simplified approach - proper implementation would parse SQL
		if !containsTeamFilter(query) {
			if containsWhere(query) {
				query = fmt.Sprintf("%s AND team_id = '%s'", query, req.TeamID)
			} else {
				query = fmt.Sprintf("%s WHERE team_id = '%s'", query, req.TeamID)
			}
		}
	}

	// Execute query
	results, err := client.Query(ctx, query)
	if err != nil {
		return &QueryResponse{
			Error: fmt.Sprintf("Query execution failed: %v", err),
		}, nil
	}

	return &QueryResponse{
		Data: results,
	}, nil
}

// Helper functions for basic SQL parsing
func containsTeamFilter(query string) bool {
	// Simple case-insensitive check - in production, use proper SQL parser
	return contains(query, "team_id") || contains(query, "TEAM_ID")
}

func containsWhere(query string) bool {
	return contains(query, "WHERE") || contains(query, "where") || contains(query, "Where")
}

func contains(s, substr string) bool {
	// Simple substring check
	for i := 0; i <= len(s)-len(substr); i++ {
		if s[i:i+len(substr)] == substr {
			return true
		}
	}
	return false
}

type FunnelRequest struct {
	Steps    []FunnelStep          `json:"steps"`
	DateRange DateRange            `json:"date_range"`
	TeamID   string                `json:"team_id"`
	ProjectID string               `json:"project_id,omitempty"`
}

type FunnelStep struct {
	EventName  string                 `json:"event_name"`
	Properties map[string]interface{} `json:"properties,omitempty"`
}

type DateRange struct {
	Start int64 `json:"start"`
	End   int64 `json:"end"`
}

type FunnelResponse struct {
	Steps     []FunnelStepResult `json:"steps"`
	Total     int                `json:"total"`
	DropOffs  []DropOff          `json:"drop_offs"`
}

type FunnelStepResult struct {
	Step        FunnelStep `json:"step"`
	Users       int        `json:"users"`
	Conversions int        `json:"conversions"`
	Rate        float64    `json:"rate"`
}

type DropOff struct {
	FromStep int     `json:"from_step"`
	ToStep   int     `json:"to_step"`
	Count    int     `json:"count"`
	Rate     float64 `json:"rate"`
}

// Funnel calculates funnel conversion metrics
//
//encore:api public method=POST path=/analytics/funnel
func Funnel(ctx context.Context, req *FunnelRequest) (*FunnelResponse, error) {
	// TODO: Validate team access via Convex (Phase 2 - add when Convex integration is ready)

	if len(req.Steps) == 0 {
		return &FunnelResponse{
			Steps: []FunnelStepResult{},
		}, nil
	}

	// Get ClickHouse client
	client, err := clickhouse.NewClient(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to connect to ClickHouse: %w", err)
	}
	defer client.Close()

	// Convert timestamp range
	startTime := time.Unix(req.DateRange.Start, 0)
	endTime := time.Unix(req.DateRange.End, 0)

	// Build funnel query
	// This is a simplified funnel calculation - in production, use window functions for better performance
	steps := []FunnelStepResult{}
	dropOffs := []DropOff{}

	// Calculate users for each step
	var previousUsers int64 = 0
	for i, step := range req.Steps {
		// Build query for this step
		query := fmt.Sprintf(`
			SELECT COUNT(DISTINCT user_id) as users
			FROM events
			WHERE team_id = '%s'
				AND timestamp >= ?
				AND timestamp <= ?
				AND event_name = ?
		`, req.TeamID)

		// Add project filter if specified
		if req.ProjectID != "" {
			query = fmt.Sprintf("%s AND project_id = '%s'", query, req.ProjectID)
		}

		// Add property filters if specified
		if len(step.Properties) > 0 {
			for k, v := range step.Properties {
				query = fmt.Sprintf("%s AND properties['%s'] = '%v'", query, k, v)
			}
		}

		// Execute query
		results, err := client.Query(ctx, query, startTime, endTime, step.EventName)
		if err != nil {
			return nil, fmt.Errorf("failed to query step %d: %w", i, err)
		}

		var users int64 = 0
		if len(results) > 0 {
			if usersVal, ok := results[0]["users"].(uint64); ok {
				users = int64(usersVal)
			} else if usersVal, ok := results[0]["users"].(int64); ok {
				users = usersVal
			}
		}

		// Calculate conversion rate
		var rate float64 = 0
		if i == 0 {
			// First step - 100% conversion
			rate = 100.0
		} else if previousUsers > 0 {
			rate = float64(users) / float64(previousUsers) * 100.0
		}

		steps = append(steps, FunnelStepResult{
			Step:        step,
			Users:       int(users),
			Conversions: int(users),
			Rate:        rate,
		})

		// Calculate drop-off from previous step
		if i > 0 && previousUsers > 0 {
			dropOffCount := previousUsers - users
			dropOffRate := float64(dropOffCount) / float64(previousUsers) * 100.0
			dropOffs = append(dropOffs, DropOff{
				FromStep: i - 1,
				ToStep:   i,
				Count:    int(dropOffCount),
				Rate:     dropOffRate,
			})
		}

		previousUsers = users
	}

	// Calculate total (users who reached first step)
	total := 0
	if len(steps) > 0 {
		total = steps[0].Users
	}

	return &FunnelResponse{
		Steps:    steps,
		Total:    total,
		DropOffs: dropOffs,
	}, nil
}

