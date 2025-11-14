package events

import (
	"context"
	"encore-events/lib/convex"
	"encore-events/svc/processing"
	"encore.dev/rpc"
	"fmt"
	"time"

	"github.com/google/uuid"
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
	// Validate API key
	apiKeyRecord, err := convex.ValidateAPIKey(ctx, req.APIKey)
	if err != nil {
		return &TrackResponse{
			Success: false,
			Error:   fmt.Sprintf("Invalid API key: %v", err),
		}, nil
	}

	// Check permissions
	if !apiKeyRecord.Permissions.CanIngest {
		return &TrackResponse{
			Success: false,
			Error:   "API key does not have ingest permission",
		}, nil
	}

	// Validate event type if restrictions exist
	if len(apiKeyRecord.Permissions.AllowedEventTypes) > 0 {
		allowed := false
		for _, eventType := range apiKeyRecord.Permissions.AllowedEventTypes {
			if eventType == req.EventName {
				allowed = true
				break
			}
		}
		if !allowed {
			return &TrackResponse{
				Success: false,
				Error:   fmt.Sprintf("Event type '%s' not allowed for this API key", req.EventName),
			}, nil
		}
	}

	// Validate project/team match
	if apiKeyRecord.ProjectID != req.ProjectID {
		return &TrackResponse{
			Success: false,
			Error:   "Project ID mismatch",
		}, nil
	}

	if apiKeyRecord.TeamID != req.TeamID {
		return &TrackResponse{
			Success: false,
			Error:   "Team ID mismatch",
		}, nil
	}

	// Generate event ID
	eventID := uuid.New().String()

	// Set timestamp if not provided
	timestamp := req.Timestamp
	if timestamp == 0 {
		timestamp = time.Now().Unix()
	}

	// Create event message
	eventMsg := &processing.EventMessage{
		EventID:       eventID,
		OrganizationID: req.OrganizationID,
		ProjectID:     req.ProjectID,
		TeamID:        req.TeamID,
		UserID:        req.UserID,
		SessionID:     req.SessionID,
		EventName:     req.EventName,
		Properties:    req.Properties,
		Timestamp:     timestamp,
		PageURL:       req.Page.URL,
		Referrer:      req.Page.Referrer,
		UserAgent:     req.Device.UserAgent,
		IPAddress:     req.Device.IP,
	}

	// Publish to Pub/Sub for async processing
	if err := processing.EventTopic.Publish(ctx, eventMsg); err != nil {
		return &TrackResponse{
			Success: false,
			Error:   fmt.Sprintf("Failed to queue event: %v", err),
		}, nil
	}

	return &TrackResponse{
		Success: true,
		EventID: eventID,
	}, nil
}

// BatchTrack handles batch event ingestion
//
//encore:api public method=POST path=/events/batch
func BatchTrack(ctx context.Context, req []TrackRequest) (*TrackResponse, error) {
	if len(req) == 0 {
		return &TrackResponse{
			Success: false,
			Error:   "Empty batch",
		}, nil
	}

	// Validate all events use the same API key
	if len(req) > 0 {
		firstAPIKey := req[0].APIKey
		for i, event := range req {
			if event.APIKey != firstAPIKey {
				return &TrackResponse{
					Success: false,
					Error:   fmt.Sprintf("All events in batch must use the same API key (mismatch at index %d)", i),
				}, nil
			}
		}
	}

	// Validate API key once for the batch
	apiKeyRecord, err := convex.ValidateAPIKey(ctx, req[0].APIKey)
	if err != nil {
		return &TrackResponse{
			Success: false,
			Error:   fmt.Sprintf("Invalid API key: %v", err),
		}, nil
	}

	if !apiKeyRecord.Permissions.CanIngest {
		return &TrackResponse{
			Success: false,
			Error:   "API key does not have ingest permission",
		}, nil
	}

	// Process each event
	var errors []error
	for _, eventReq := range req {
		// Validate event type if restrictions exist
		if len(apiKeyRecord.Permissions.AllowedEventTypes) > 0 {
			allowed := false
			for _, eventType := range apiKeyRecord.Permissions.AllowedEventTypes {
				if eventType == eventReq.EventName {
					allowed = true
					break
				}
			}
			if !allowed {
				errors = append(errors, fmt.Errorf("event type '%s' not allowed", eventReq.EventName))
				continue
			}
		}

		// Validate project/team match
		if apiKeyRecord.ProjectID != eventReq.ProjectID || apiKeyRecord.TeamID != eventReq.TeamID {
			errors = append(errors, fmt.Errorf("project/team ID mismatch for event '%s'", eventReq.EventName))
			continue
		}

		// Generate event ID
		eventID := uuid.New().String()

		// Set timestamp if not provided
		timestamp := eventReq.Timestamp
		if timestamp == 0 {
			timestamp = time.Now().Unix()
		}

		// Create event message
		eventMsg := &processing.EventMessage{
			EventID:       eventID,
			OrganizationID: eventReq.OrganizationID,
			ProjectID:     eventReq.ProjectID,
			TeamID:        eventReq.TeamID,
			UserID:        eventReq.UserID,
			SessionID:     eventReq.SessionID,
			EventName:     eventReq.EventName,
			Properties:    eventReq.Properties,
			Timestamp:     timestamp,
			PageURL:       eventReq.Page.URL,
			Referrer:      eventReq.Page.Referrer,
			UserAgent:     eventReq.Device.UserAgent,
			IPAddress:     eventReq.Device.IP,
		}

		// Publish to Pub/Sub
		if err := processing.EventTopic.Publish(ctx, eventMsg); err != nil {
			errors = append(errors, fmt.Errorf("failed to queue event '%s': %w", eventReq.EventName, err))
		}
	}

	if len(errors) > 0 {
		return &TrackResponse{
			Success: false,
			Error:   fmt.Sprintf("Failed to process %d events: %v", len(errors), errors),
		}, nil
	}

	return &TrackResponse{
		Success: true,
	}, nil
}

