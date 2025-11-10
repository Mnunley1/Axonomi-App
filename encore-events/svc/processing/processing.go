package processing

import (
	"context"
	"encore.dev/pubsub"
	"encore.dev/rpc"
)

// EventMessage represents an event to be processed
type EventMessage struct {
	EventID       string                 `json:"event_id"`
	OrganizationID string                `json:"organization_id"`
	ProjectID     string                 `json:"project_id"`
	TeamID        string                 `json:"team_id"`
	UserID        string                 `json:"user_id,omitempty"`
	SessionID     string                 `json:"session_id"`
	EventName     string                 `json:"event_name"`
	Properties    map[string]interface{} `json:"properties"`
	Timestamp     int64                  `json:"timestamp"`
	PageURL       string                 `json:"page_url,omitempty"`
	Referrer      string                 `json:"referrer,omitempty"`
	UserAgent     string                 `json:"user_agent,omitempty"`
	IPAddress     string                 `json:"ip_address,omitempty"`
}

// EventTopic is the pub/sub topic for event processing
var EventTopic = pubsub.NewTopic[*EventMessage]("events", pubsub.TopicConfig{
	DeliveryGuarantee: pubsub.AtLeastOnce,
})

// ProcessEvents processes events and batches them to ClickHouse
//
//encore:api private
func ProcessEvents(ctx context.Context, msg *EventMessage) error {
	// TODO: Implement in Phase 2
	// - Batch events in memory
	// - When batch size/time threshold reached, insert to ClickHouse
	// - Handle errors and retries
	// - Notify Convex of new events for real-time updates

	return nil
}

// Subscribe to event topic
var _ = pubsub.NewSubscription(
	EventTopic,
	"process-events",
	pubsub.SubscriptionConfig[*EventMessage]{
		Handler: ProcessEvents,
	},
)

