/**
 * API client for sending events to Encore
 */

import type { AnalyticsConfig, EventData } from './types';
import { addToQueue, getBatch, removeFromQueue, markFailed, shouldRetry } from './queue';

let flushInterval: number | null = null;

/**
 * Send event to API
 */
export async function trackEvent(
  event: EventData,
  config: AnalyticsConfig
): Promise<void> {
  const apiUrl = config.apiUrl || 'https://your-encore-api.com';
  const endpoint = `${apiUrl}/events/track`;
  
  const payload = {
    api_key: config.apiKey,
    event_name: event.eventName,
    properties: event.properties || {},
    organization_id: config.organizationId,
    project_id: config.projectId,
    team_id: config.teamId,
    user_id: event.userId || config.userId,
    session_id: event.sessionId,
    timestamp: event.timestamp || Math.floor(Date.now() / 1000),
    page: event.page,
    device: event.device,
  };
  
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (config.debug) {
      console.log('[Axonomi] Event tracked:', event.eventName, payload);
    }
  } catch (error) {
    // Add to queue for retry
    addToQueue(event);
    
    if (config.debug) {
      console.error('[Axonomi] Failed to track event:', error);
    }
    
    // Start flush interval if not already started
    if (!flushInterval) {
      startFlushInterval(config);
    }
  }
}

/**
 * Send batch of events
 */
export async function trackBatch(
  events: EventData[],
  config: AnalyticsConfig
): Promise<void> {
  const apiUrl = config.apiUrl || 'https://your-encore-api.com';
  const endpoint = `${apiUrl}/events/batch`;
  
  const payload = events.map(event => ({
    api_key: config.apiKey,
    event_name: event.eventName,
    properties: event.properties || {},
    organization_id: config.organizationId,
    project_id: config.projectId,
    team_id: config.teamId,
    user_id: event.userId || config.userId,
    session_id: event.sessionId,
    timestamp: event.timestamp || Math.floor(Date.now() / 1000),
    page: event.page,
    device: event.device,
  }));
  
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (config.debug) {
      console.log('[Axonomi] Batch tracked:', events.length, 'events');
    }
  } catch (error) {
    // Add failed events back to queue
    events.forEach(event => addToQueue(event));
    
    if (config.debug) {
      console.error('[Axonomi] Failed to track batch:', error);
    }
  }
}

/**
 * Start flush interval to retry queued events
 */
function startFlushInterval(config: AnalyticsConfig): void {
  if (flushInterval) return;
  
  flushInterval = window.setInterval(() => {
    flushQueue(config);
  }, 5000); // Flush every 5 seconds
}

/**
 * Flush queued events
 */
export async function flushQueue(config: AnalyticsConfig): Promise<void> {
  const batch = getBatch();
  if (batch.length === 0) {
    if (flushInterval) {
      clearInterval(flushInterval);
      flushInterval = null;
    }
    return;
  }
  
  const eventsToSend: EventData[] = [];
  const eventsToRemove: typeof batch = [];
  
  for (const event of batch) {
    if (shouldRetry(event)) {
      eventsToSend.push(event);
    } else {
      // Max retries reached, remove from queue
      eventsToRemove.push(event);
    }
  }
  
  if (eventsToSend.length > 0) {
    try {
      await trackBatch(eventsToSend, config);
      // Remove successfully sent events
      removeFromQueue(eventsToSend);
    } catch (error) {
      // Mark events as failed
      eventsToSend.forEach(event => markFailed(event));
    }
  }
  
  // Remove events that exceeded max retries
  if (eventsToRemove.length > 0) {
    removeFromQueue(eventsToRemove);
  }
}

