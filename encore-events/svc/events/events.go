package events

import (
	"context"
	"encore.dev/rpc"
)

type TrackRequest struct {
	APIKey        string                 `json:"api_key"`
	EventName     string                 `json:"event_name"`
	Properties    map[string]interface{} `json:"properties"`
	OrganizationID string                `json:"organization_id"`
	ProjectID     string                 `json:"project_id"`
	TeamID        string                 `json:"team_id"`
	UserID        string                 `json:"user_id,omitempty"`
	SessionID     string                 `json:"session_id"`
	Timestamp     int64                  `json:"timestamp"`
	Page          PageInfo               `json:"page,omitempty"`
	Device        DeviceInfo             `json:"device,omitempty"`
}

type PageInfo struct {
	URL      string `json:"url"`
	Referrer string `json:"referrer,omitempty"`
	Title    string `json:"title,omitempty"`
}

type DeviceInfo struct {
	UserAgent string `json:"user_agent"`
	IP        string `json:"ip,omitempty"`
}

type TrackResponse struct {
	Success bool   `json:"success"`
	EventID string `json:"event_id,omitempty"`
	Error   string `json:"error,omitempty"`
}

// Track handles event ingestion from SDKs
//
//encore:api public method=POST path=/events/track
func Track(ctx context.Context, req *TrackRequest) (*TrackResponse, error) {
	// TODO: Implement in Phase 2
	// - Validate API key and permissions
	// - Check team/project access
	// - Queue event for processing
	// - Return event ID

	return &TrackResponse{
		Success: true,
		EventID: "placeholder",
	}, nil
}

// BatchTrack handles batch event ingestion
//
//encore:api public method=POST path=/events/batch
func BatchTrack(ctx context.Context, req []TrackRequest) (*TrackResponse, error) {
	// TODO: Implement in Phase 2
	// - Process batch of events
	// - Validate each event
	// - Queue for batch processing

	return &TrackResponse{
		Success: true,
	}, nil
}

