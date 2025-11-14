/**
 * Configuration options for the Analytics SDK
 */
export interface AnalyticsConfig {
  /** API key for authentication */
  apiKey: string;
  /** API endpoint URL (defaults to Encore API) */
  apiUrl?: string;
  /** Organization ID */
  organizationId: string;
  /** Project ID */
  projectId: string;
  /** Team ID */
  teamId: string;
  /** User ID (optional, can be set later with identify) */
  userId?: string;
  /** Auto-tracking configuration */
  autoTrack?: AutoTrackConfig;
  /** Enable debug logging */
  debug?: boolean;
}

/**
 * Auto-tracking configuration
 */
export interface AutoTrackConfig {
  /** Enable automatic page view tracking (default: true) */
  pageViews?: boolean;
  /** Enable automatic click tracking (default: false) */
  clicks?: boolean;
  /** CSS selectors for click tracking (default: ['a', 'button']) */
  clickSelectors?: string[];
  /** Enable automatic form submission tracking (default: false) */
  forms?: boolean;
  /** Enable automatic error tracking (default: true) */
  errors?: boolean;
  /** Enable SPA-aware routing (default: true) */
  spa?: boolean;
}

/**
 * Event properties
 */
export interface EventProperties {
  [key: string]: string | number | boolean | null | undefined;
}

/**
 * Page information
 */
export interface PageInfo {
  url: string;
  referrer?: string;
  title?: string;
}

/**
 * Device information
 */
export interface DeviceInfo {
  userAgent: string;
  ip?: string;
}

/**
 * Event data structure
 */
export interface EventData {
  eventName: string;
  properties?: EventProperties;
  userId?: string;
  sessionId: string;
  timestamp?: number;
  page?: PageInfo;
  device?: DeviceInfo;
}

/**
 * Identify user data
 */
export interface IdentifyData {
  userId: string;
  traits?: EventProperties;
}

