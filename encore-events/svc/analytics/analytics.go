package analytics

import (
	"context"
	"encore.dev/rpc"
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
	// TODO: Implement in Phase 2
	// - Validate team access
	// - Build ClickHouse query with team filtering
	// - Execute query
	// - Return results

	return &QueryResponse{
		Data: nil,
	}, nil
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
	// TODO: Implement in Phase 2
	// - Validate team access
	// - Build ClickHouse funnel query
	// - Calculate conversion rates
	// - Return results

	return &FunnelResponse{}, nil
}

