package processing

import (
	"bytes"
	"context"
	"encore-events/lib/clickhouse"
	"encore.dev/pubsub"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"sync"
	"time"

	"github.com/google/uuid"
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

// Batch configuration
const (
	batchSize      = 1000  // Number of events per batch
	batchTimeout   = 5     // Seconds to wait before flushing batch
	maxRetries     = 3     // Maximum retry attempts
	retryDelay     = 1     // Initial retry delay in seconds
)

// eventBatch holds a batch of events waiting to be inserted
type eventBatch struct {
	events []clickhouse.Event
	mu     sync.Mutex
	timer  *time.Timer
}

var (
	batch     = &eventBatch{events: make([]clickhouse.Event, 0, batchSize)}
	chClient  *clickhouse.Client
	chClientMu sync.Mutex
)

// getClickHouseClient returns a singleton ClickHouse client
func getClickHouseClient(ctx context.Context) (*clickhouse.Client, error) {
	chClientMu.Lock()
	defer chClientMu.Unlock()

	if chClient != nil {
		return chClient, nil
	}

	client, err := clickhouse.NewClient(ctx)
	if err != nil {
		return nil, err
	}

	chClient = client
	return chClient, nil
}

// convertProperties converts map[string]interface{} to map[string]string for ClickHouse
func convertProperties(props map[string]interface{}) map[string]string {
	result := make(map[string]string)
	for k, v := range props {
		result[k] = fmt.Sprintf("%v", v)
	}
	return result
}

// flushBatch flushes the current batch to ClickHouse
func flushBatch(ctx context.Context) error {
	batch.mu.Lock()
	defer batch.mu.Unlock()

	if len(batch.events) == 0 {
		return nil
	}

	client, err := getClickHouseClient(ctx)
	if err != nil {
		return fmt.Errorf("failed to get ClickHouse client: %w", err)
	}

	// Copy events and clear batch
	events := make([]clickhouse.Event, len(batch.events))
	copy(events, batch.events)
	batch.events = batch.events[:0]

	// Cancel timer if it exists
	if batch.timer != nil {
		batch.timer.Stop()
		batch.timer = nil
	}

	// Insert with retries
	var lastErr error
	for attempt := 0; attempt < maxRetries; attempt++ {
		if attempt > 0 {
			delay := time.Duration(attempt) * retryDelay * time.Second
			log.Printf("Retrying ClickHouse insert (attempt %d/%d) after %v", attempt+1, maxRetries, delay)
			time.Sleep(delay)
		}

		if err := client.InsertEvents(ctx, events); err != nil {
			lastErr = err
			log.Printf("ClickHouse insert failed (attempt %d/%d): %v", attempt+1, maxRetries, err)
			continue
		}

		// Success - notify Convex of new events
		// Generate event IDs for webhook (ClickHouse events don't store original event IDs)
		eventIDs := make([]string, len(events))
		for i := range events {
			eventIDs[i] = generateEventID()
		}
		notifyConvex(ctx, events, eventIDs)
		return nil
	}

	return fmt.Errorf("failed to insert events after %d attempts: %w", maxRetries, lastErr)
}

// notifyConvex notifies Convex of new events for real-time updates
// Note: This is called with events that have been successfully inserted to ClickHouse
// We need to track event IDs separately since ClickHouse events don't have the original event ID
func notifyConvex(ctx context.Context, events []clickhouse.Event, eventIDs []string) {
	convexWebhookURL := os.Getenv("CONVEX_WEBHOOK_URL")
	if convexWebhookURL == "" {
		// Convex webhook not configured, skip notification
		return
	}

	if len(events) == 0 {
		return
	}

	// Convert ClickHouse events to webhook payload
	webhookEvents := make([]map[string]interface{}, 0, len(events))
	for i, event := range events {
		eventID := generateEventID()
		if i < len(eventIDs) && eventIDs[i] != "" {
			eventID = eventIDs[i]
		}
		
		webhookEvents = append(webhookEvents, map[string]interface{}{
			"event_id":        eventID,
			"project_id":      event.ProjectID,
			"event_name":      event.EventName,
			"timestamp":       event.Timestamp.Unix(),
			"organization_id": event.OrganizationID,
			"team_id":         event.TeamID,
		})
	}

	payload := map[string]interface{}{
		"events": webhookEvents,
	}

	jsonData, err := json.Marshal(payload)
	if err != nil {
		log.Printf("Failed to marshal Convex webhook payload: %v", err)
		return
	}

	// Send webhook to Convex
	req, err := http.NewRequestWithContext(ctx, "POST", fmt.Sprintf("%s/webhooks/encore/events", convexWebhookURL), bytes.NewBuffer(jsonData))
	if err != nil {
		log.Printf("Failed to create Convex webhook request: %v", err)
		return
	}

	req.Header.Set("Content-Type", "application/json")

	client := &http.Client{Timeout: 5 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		log.Printf("Failed to send Convex webhook: %v", err)
		return
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		log.Printf("Convex webhook returned status %d: %s", resp.StatusCode, string(body))
	}
}

// generateEventID generates a unique event ID
func generateEventID() string {
	return uuid.New().String()
}

// ProcessEvents processes events and batches them to ClickHouse
func ProcessEvents(ctx context.Context, msg *EventMessage) error {
	// Convert timestamp from Unix timestamp to time.Time
	timestamp := time.Unix(msg.Timestamp, 0)

	// Convert event message to ClickHouse event
	event := clickhouse.Event{
		Timestamp:      timestamp,
		OrganizationID: msg.OrganizationID,
		ProjectID:      msg.ProjectID,
		TeamID:         msg.TeamID,
		UserID:         msg.UserID,
		SessionID:      msg.SessionID,
		EventName:      msg.EventName,
		Properties:     convertProperties(msg.Properties),
		PageURL:        msg.PageURL,
		Referrer:       msg.Referrer,
		UserAgent:      msg.UserAgent,
		IPAddress:      msg.IPAddress,
	}

	// Add to batch
	batch.mu.Lock()
	batch.events = append(batch.events, event)

	shouldFlush := len(batch.events) >= batchSize

	// Set up timer for timeout-based flushing if this is the first event in batch
	if batch.timer == nil && len(batch.events) == 1 {
		batch.timer = time.AfterFunc(batchTimeout*time.Second, func() {
			if err := flushBatch(ctx); err != nil {
				log.Printf("Error flushing batch on timeout: %v", err)
			}
		})
	}

	batch.mu.Unlock()

	// Flush if batch is full
	if shouldFlush {
		if err := flushBatch(ctx); err != nil {
			return fmt.Errorf("failed to flush batch: %w", err)
		}
	}

	return nil
}

// Subscribe to event topic with batching
var _ = pubsub.NewSubscription(
	EventTopic,
	"process-events",
	pubsub.SubscriptionConfig[*EventMessage]{
		Handler: ProcessEvents,
		// Process messages one at a time for batching control
		MaxConcurrency: 1,
	},
)

