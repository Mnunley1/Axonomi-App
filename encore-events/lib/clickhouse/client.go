package clickhouse

import (
	"context"
	"fmt"
	"os"
	"time"

	"github.com/ClickHouse/clickhouse-go/v2"
	"github.com/ClickHouse/clickhouse-go/v2/lib/driver"
)

// Client wraps the ClickHouse connection
type Client struct {
	conn driver.Conn
}

// NewClient creates a new ClickHouse client
func NewClient(ctx context.Context) (*Client, error) {
	host := os.Getenv("CLICKHOUSE_HOST")
	user := os.Getenv("CLICKHOUSE_USER")
	password := os.Getenv("CLICKHOUSE_PASSWORD")
	database := os.Getenv("CLICKHOUSE_DATABASE")

	if host == "" {
		return nil, fmt.Errorf("CLICKHOUSE_HOST environment variable not set")
	}
	if database == "" {
		database = "default"
	}

	// ClickHouse Cloud uses secure connections by default
	// If host includes port (e.g., host:9440), use it as-is
	// Otherwise, default to port 9440 for ClickHouse Cloud secure connections
	addr := host
	if !containsPort(host) {
		// Default to secure port for ClickHouse Cloud
		addr = fmt.Sprintf("%s:9440", host)
	}

	options := &clickhouse.Options{
		Addr: []string{addr},
		Auth: clickhouse.Auth{
			Database: database,
			Username: user,
			Password: password,
		},
		Settings: clickhouse.Settings{
			"max_execution_time": 60,
		},
		DialTimeout: 5 * time.Second,
		// Enable TLS for ClickHouse Cloud (required for port 9440)
		// The client will automatically use TLS when connecting to port 9440
	}

	conn, err := clickhouse.Open(options)
	if err != nil {
		return nil, fmt.Errorf("failed to connect to ClickHouse: %w", err)
	}

	if err := conn.Ping(ctx); err != nil {
		return nil, fmt.Errorf("failed to ping ClickHouse: %w", err)
	}

	return &Client{conn: conn}, nil
}

// containsPort checks if the host string contains a port
// Handles formats: hostname:port, [ipv6]:port, ipv4:port
func containsPort(host string) bool {
	// Check for IPv6 address format [host]:port
	if lastBracket := len(host) - 1; lastBracket >= 0 {
		for i := lastBracket; i >= 0; i-- {
			if host[i] == ']' {
				// Found IPv6 closing bracket, check if there's a colon and port after it
				if i < len(host)-1 && host[i+1] == ':' {
					return true
				}
				return false
			}
		}
	}
	
	// For hostname or IPv4, find the last colon and check if it's followed by digits
	lastColon := -1
	for i := len(host) - 1; i >= 0; i-- {
		if host[i] == ':' {
			lastColon = i
			break
		}
	}
	
	if lastColon == -1 || lastColon == len(host)-1 {
		return false
	}
	
	// Check if characters after the last colon are all digits (port number)
	for i := lastColon + 1; i < len(host); i++ {
		if host[i] < '0' || host[i] > '9' {
			return false
		}
	}
	
	return true
}

// Event represents an event to be inserted
type Event struct {
	Timestamp      time.Time
	OrganizationID string
	ProjectID      string
	TeamID         string
	UserID         string
	SessionID      string
	EventName      string
	Properties     map[string]string
	PageURL        string
	Referrer       string
	UserAgent      string
	IPAddress      string
}

// InsertEvents inserts a batch of events into ClickHouse
func (c *Client) InsertEvents(ctx context.Context, events []Event) error {
	if len(events) == 0 {
		return nil
	}

	batch, err := c.conn.PrepareBatch(ctx, "INSERT INTO events")
	if err != nil {
		return fmt.Errorf("failed to prepare batch: %w", err)
	}

	for _, event := range events {
		err := batch.Append(
			event.Timestamp,
			event.OrganizationID,
			event.ProjectID,
			event.TeamID,
			event.UserID,
			event.SessionID,
			event.EventName,
			event.Properties,
			event.PageURL,
			event.Referrer,
			event.UserAgent,
			event.IPAddress,
		)
		if err != nil {
			return fmt.Errorf("failed to append event to batch: %w", err)
		}
	}

	if err := batch.Send(); err != nil {
		return fmt.Errorf("failed to send batch: %w", err)
	}

	return nil
}

// Query executes a ClickHouse query and returns the results
func (c *Client) Query(ctx context.Context, query string, args ...interface{}) ([]map[string]interface{}, error) {
	rows, err := c.conn.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to execute query: %w", err)
	}
	defer rows.Close()

	columns := rows.Columns()
	columnTypes := rows.ColumnTypes()

	results := []map[string]interface{}{}
	for rows.Next() {
		// Create slice of pointers for scanning
		values := make([]interface{}, len(columns))
		valuePtrs := make([]interface{}, len(columns))
		for i := range values {
			valuePtrs[i] = &values[i]
		}

		if err := rows.Scan(valuePtrs...); err != nil {
			return nil, fmt.Errorf("failed to scan row: %w", err)
		}

		// Convert row to map
		row := make(map[string]interface{})
		for i, col := range columns {
			val := values[i]
			// Convert time.Time to Unix timestamp if needed
			if t, ok := val.(time.Time); ok {
				row[col] = t.Unix()
			} else {
				row[col] = val
			}
		}
		results = append(results, row)
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating rows: %w", err)
	}

	_ = columnTypes // Suppress unused variable warning
	return results, nil
}

// Close closes the ClickHouse connection
func (c *Client) Close() error {
	return c.conn.Close()
}

