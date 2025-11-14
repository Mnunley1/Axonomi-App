/**
 * Axonomi Web SDK
 * 
 * Analytics tracking SDK for web applications
 */

import type {
  AnalyticsConfig,
  EventProperties,
  IdentifyData,
  PageInfo,
} from './types';
import { getOrCreateSession, updateSessionActivity } from './session';
import { initAutoTrack, trackPageView } from './tracker';
import { trackEvent, trackBatch, flushQueue } from './api';

/**
 * Main Analytics class
 */
export class Analytics {
  private config: AnalyticsConfig | null = null;
  private initialized = false;

  /**
   * Initialize the analytics SDK
   */
  init(config: AnalyticsConfig): void {
    if (this.initialized) {
      if (config.debug) {
        console.warn('[Axonomi] SDK already initialized');
      }
      return;
    }

    this.config = config;
    this.initialized = true;

    // Initialize auto-tracking
    initAutoTrack(config);

    if (config.debug) {
      console.log('[Axonomi] SDK initialized', config);
    }
  }

  /**
   * Track a custom event
   */
  track(eventName: string, properties?: EventProperties): void {
    if (!this.config) {
      console.error('[Axonomi] SDK not initialized. Call init() first.');
      return;
    }

    const session = getOrCreateSession();
    updateSessionActivity();

    trackEvent(
      {
        eventName,
        properties,
        userId: this.config.userId,
        sessionId: session.id,
        page: {
          url: window.location.href,
          referrer: document.referrer,
          title: document.title,
        },
        device: {
          userAgent: navigator.userAgent,
        },
      },
      this.config
    );
  }

  /**
   * Identify a user
   */
  identify(userId: string, traits?: EventProperties): void {
    if (!this.config) {
      console.error('[Axonomi] SDK not initialized. Call init() first.');
      return;
    }

    this.config.userId = userId;

    const session = getOrCreateSession();
    updateSessionActivity();

    trackEvent(
      {
        eventName: 'identify',
        properties: traits,
        userId,
        sessionId: session.id,
        page: {
          url: window.location.href,
          referrer: document.referrer,
          title: document.title,
        },
        device: {
          userAgent: navigator.userAgent,
        },
      },
      this.config
    );
  }

  /**
   * Track a page view
   */
  page(name?: string, properties?: EventProperties): void {
    if (!this.config) {
      console.error('[Axonomi] SDK not initialized. Call init() first.');
      return;
    }

    trackPageView();

    if (name || properties) {
      this.track('page_viewed', {
        ...properties,
        page_name: name,
      });
    }
  }

  /**
   * Track a batch of events
   */
  batch(events: Array<{ eventName: string; properties?: EventProperties }>): void {
    if (!this.config) {
      console.error('[Axonomi] SDK not initialized. Call init() first.');
      return;
    }

    const session = getOrCreateSession();
    updateSessionActivity();

    const eventData = events.map(event => ({
      eventName: event.eventName,
      properties: event.properties,
      userId: this.config!.userId,
      sessionId: session.id,
      page: {
        url: window.location.href,
        referrer: document.referrer,
        title: document.title,
      },
      device: {
        userAgent: navigator.userAgent,
      },
    }));

    trackBatch(eventData, this.config);
  }

  /**
   * Reset user identification
   */
  reset(): void {
    if (this.config) {
      this.config.userId = undefined;
    }
  }

  /**
   * Flush queued events (useful for testing or before page unload)
   */
  async flush(): Promise<void> {
    if (!this.config) {
      return;
    }

    await flushQueue(this.config);
  }
}

// Create singleton instance
const analytics = new Analytics();

// Export singleton instance and class
export default analytics;
export { Analytics };

// Export types
export type {
  AnalyticsConfig,
  AutoTrackConfig,
  EventProperties,
  IdentifyData,
  PageInfo,
  DeviceInfo,
  EventData,
} from './types';

