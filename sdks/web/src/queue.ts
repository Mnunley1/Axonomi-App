/**
 * Event queue with offline support and retry logic
 */

import type { EventData } from './types';

const QUEUE_KEY = 'axonomi_event_queue';
const MAX_QUEUE_SIZE = 100;
const BATCH_SIZE = 10;
const RETRY_DELAY = 1000; // 1 second
const MAX_RETRIES = 3;

interface QueuedEvent extends EventData {
  retries: number;
  queuedAt: number;
}

/**
 * Get events from queue
 */
export function getQueue(): QueuedEvent[] {
  const stored = localStorage.getItem(QUEUE_KEY);
  if (!stored) return [];
  
  try {
    return JSON.parse(stored);
  } catch (e) {
    return [];
  }
}

/**
 * Add event to queue
 */
export function addToQueue(event: EventData): void {
  const queue = getQueue();
  
  // Limit queue size
  if (queue.length >= MAX_QUEUE_SIZE) {
    queue.shift(); // Remove oldest event
  }
  
  queue.push({
    ...event,
    retries: 0,
    queuedAt: Date.now(),
  });
  
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

/**
 * Remove events from queue
 */
export function removeFromQueue(events: QueuedEvent[]): void {
  const queue = getQueue();
  const eventIds = new Set(events.map(e => `${e.eventName}-${e.timestamp}-${e.sessionId}`));
  
  const filtered = queue.filter(e => {
    const id = `${e.eventName}-${e.timestamp}-${e.sessionId}`;
    return !eventIds.has(id);
  });
  
  localStorage.setItem(QUEUE_KEY, JSON.stringify(filtered));
}

/**
 * Get batch of events to send
 */
export function getBatch(): QueuedEvent[] {
  const queue = getQueue();
  return queue.slice(0, BATCH_SIZE);
}

/**
 * Mark event as failed (increment retries)
 */
export function markFailed(event: QueuedEvent): void {
  const queue = getQueue();
  const index = queue.findIndex(e => 
    e.eventName === event.eventName &&
    e.timestamp === event.timestamp &&
    e.sessionId === event.sessionId
  );
  
  if (index !== -1) {
    queue[index].retries += 1;
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  }
}

/**
 * Check if event should be retried
 */
export function shouldRetry(event: QueuedEvent): boolean {
  return event.retries < MAX_RETRIES;
}

/**
 * Clear the queue
 */
export function clearQueue(): void {
  localStorage.removeItem(QUEUE_KEY);
}

