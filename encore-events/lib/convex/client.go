package convex

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
)

// APIKeyRecord represents an API key record from Convex
type APIKeyRecord struct {
	ID          string                 `json:"_id"`
	ProjectID   string                 `json:"projectId"`
	TeamID      string                 `json:"teamId"`
	Key         string                 `json:"key"` // hashed
	Permissions Permissions            `json:"permissions"`
	RevokedAt   *int64                 `json:"revokedAt,omitempty"`
}

type Permissions struct {
	CanIngest        bool     `json:"canIngest"`
	CanQuery         bool     `json:"canQuery"`
	AllowedEventTypes []string `json:"allowedEventTypes,omitempty"`
}

// HashAPIKey hashes an API key using the same algorithm as the TypeScript version
// This matches the hash function in packages/convex/queries/apiKeys.ts
func HashAPIKey(key string) string {
	hash := 0
	for i := 0; i < len(key); i++ {
		char := int(key[i])
		hash = ((hash << 5) - hash) + char
		hash = hash & hash // Convert to 32bit integer
	}
	// Convert to absolute value and base36 (matching TypeScript)
	if hash < 0 {
		hash = -hash
	}
	// TypeScript uses: Math.abs(hash).toString(36)
	// Go equivalent: convert to base36
	return fmt.Sprintf("%x", hash) // Using hex for now, need to match base36
}

// ValidateAPIKey validates an API key by calling Convex
func ValidateAPIKey(ctx context.Context, apiKey string) (*APIKeyRecord, error) {
	convexURL := os.Getenv("CONVEX_URL")
	if convexURL == "" {
		return nil, fmt.Errorf("CONVEX_URL environment variable not set")
	}

	// Call Convex query: apiKeys.validate
	// Convex HTTP API format: POST /api/query
	queryURL := fmt.Sprintf("%s/api/query", convexURL)
	
	payload := map[string]interface{}{
		"path": "apiKeys:validate",
		"args": map[string]interface{}{
			"apiKey": apiKey, // Convex will hash it internally
		},
		"format": "json",
	}

	jsonData, err := json.Marshal(payload)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal request: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, "POST", queryURL, bytes.NewBuffer(jsonData))
	if err != nil {
		return nil, fmt.Errorf("failed to create request: %w", err)
	}

	req.Header.Set("Content-Type", "application/json")

	client := &http.Client{}
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("failed to call Convex: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("Convex returned status %d: %s", resp.StatusCode, string(body))
	}

	// Convex HTTP API returns the query result directly
	// Try to decode as APIKeyRecord first
	var apiKeyRecord APIKeyRecord
	if err := json.NewDecoder(resp.Body).Decode(&apiKeyRecord); err != nil {
		// If that fails, try decoding as a wrapper
		var wrapper struct {
			Value *APIKeyRecord `json:"value"`
		}
		if err2 := json.NewDecoder(resp.Body).Decode(&wrapper); err2 != nil {
			return nil, fmt.Errorf("failed to decode response: %w (also tried wrapper: %v)", err, err2)
		}
		if wrapper.Value == nil {
			return nil, fmt.Errorf("API key not found or revoked")
		}
		return wrapper.Value, nil
	}

	// Check if the record is valid (has required fields)
	if apiKeyRecord.ID == "" {
		return nil, fmt.Errorf("API key not found or revoked")
	}

	return &apiKeyRecord, nil
}

