/**
 * Auto-tracking functionality
 */

import type { AnalyticsConfig, EventProperties } from './types';
import { getOrCreateSession, updateSessionActivity } from './session';
import { trackEvent } from './api';

let config: AnalyticsConfig | null = null;
let initialized = false;

/**
 * Initialize auto-tracking
 */
export function initAutoTrack(analyticsConfig: AnalyticsConfig): void {
  if (initialized) return;
  
  config = analyticsConfig;
  initialized = true;
  
  const autoTrack = config.autoTrack ?? {};
  
  // Page view tracking
  if (autoTrack.pageViews !== false) {
    trackPageView();
    if (autoTrack.spa !== false) {
      setupSPATracking();
    }
  }
  
  // Click tracking
  if (autoTrack.clicks) {
    setupClickTracking(autoTrack.clickSelectors);
  }
  
  // Form tracking
  if (autoTrack.forms) {
    setupFormTracking();
  }
  
  // Error tracking
  if (autoTrack.errors !== false) {
    setupErrorTracking();
  }
  
  // Data attribute tracking
  setupDataAttributeTracking();
}

/**
 * Track page view
 */
export function trackPageView(): void {
  if (!config) return;
  
  const session = getOrCreateSession();
  updateSessionActivity();
  
  trackEvent({
    eventName: 'page_view',
    properties: {
      url: window.location.href,
      path: window.location.pathname,
      search: window.location.search,
      hash: window.location.hash,
      title: document.title,
      referrer: document.referrer,
    },
    sessionId: session.id,
    page: {
      url: window.location.href,
      referrer: document.referrer,
      title: document.title,
    },
    device: {
      userAgent: navigator.userAgent,
    },
  }, config);
}

/**
 * Setup SPA-aware routing
 */
function setupSPATracking(): void {
  // Track initial page view
  trackPageView();
  
  // Listen for popstate (back/forward navigation)
  window.addEventListener('popstate', () => {
    setTimeout(trackPageView, 0);
  });
  
  // Override pushState and replaceState for SPA routing
  const originalPushState = history.pushState;
  const originalReplaceState = history.replaceState;
  
  history.pushState = function(...args) {
    originalPushState.apply(history, args);
    setTimeout(trackPageView, 0);
  };
  
  history.replaceState = function(...args) {
    originalReplaceState.apply(history, args);
    setTimeout(trackPageView, 0);
  };
}

/**
 * Setup click tracking
 */
function setupClickTracking(selectors?: string[]): void {
  const defaultSelectors = ['a', 'button', '[data-track]'];
  const clickSelectors = selectors || defaultSelectors;
  
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (!target) return;
    
    // Check if element matches any selector
    const matches = clickSelectors.some(selector => {
      try {
        return target.matches(selector);
      } catch (e) {
        return false;
      }
    });
    
    if (matches) {
      const session = getOrCreateSession();
      updateSessionActivity();
      
      const properties: EventProperties = {
        element: target.tagName.toLowerCase(),
        text: target.textContent?.trim().substring(0, 100),
        href: (target as HTMLAnchorElement).href || undefined,
        id: target.id || undefined,
        className: target.className || undefined,
      };
      
      // Extract data attributes
      Array.from(target.attributes).forEach(attr => {
        if (attr.name.startsWith('data-track-')) {
          const key = attr.name.replace('data-track-', '');
          properties[key] = attr.value;
        }
      });
      
      trackEvent({
        eventName: 'click',
        properties,
        sessionId: session.id,
        page: {
          url: window.location.href,
          referrer: document.referrer,
          title: document.title,
        },
        device: {
          userAgent: navigator.userAgent,
        },
      }, config!);
    }
  });
}

/**
 * Setup form tracking
 */
function setupFormTracking(): void {
  document.addEventListener('submit', (e) => {
    const form = e.target as HTMLFormElement;
    if (!form) return;
    
    const session = getOrCreateSession();
    updateSessionActivity();
    
    const properties: EventProperties = {
      formId: form.id || undefined,
      formName: form.name || undefined,
      formAction: form.action || undefined,
      formMethod: form.method || undefined,
    };
    
    // Extract form field values (non-sensitive)
    const formData = new FormData(form);
    const fieldNames: string[] = [];
    formData.forEach((_, key) => {
      if (!key.toLowerCase().includes('password') && 
          !key.toLowerCase().includes('secret') &&
          !key.toLowerCase().includes('token')) {
        fieldNames.push(key);
      }
    });
    properties.fieldCount = fieldNames.length;
    properties.fields = fieldNames.join(',');
    
    trackEvent({
      eventName: 'form_submit',
      properties,
      sessionId: session.id,
      page: {
        url: window.location.href,
        referrer: document.referrer,
        title: document.title,
      },
      device: {
        userAgent: navigator.userAgent,
      },
    }, config!);
  });
}

/**
 * Setup error tracking
 */
function setupErrorTracking(): void {
  // JavaScript errors
  window.addEventListener('error', (e) => {
    const session = getOrCreateSession();
    updateSessionActivity();
    
    trackEvent({
      eventName: 'javascript_error',
      properties: {
        message: e.message,
        filename: e.filename,
        lineno: e.lineno,
        colno: e.colno,
        error: e.error?.toString(),
      },
      sessionId: session.id,
      page: {
        url: window.location.href,
        referrer: document.referrer,
        title: document.title,
      },
      device: {
        userAgent: navigator.userAgent,
      },
    }, config!);
  });
  
  // Unhandled promise rejections
  window.addEventListener('unhandledrejection', (e) => {
    const session = getOrCreateSession();
    updateSessionActivity();
    
    trackEvent({
      eventName: 'unhandled_promise_rejection',
      properties: {
        reason: e.reason?.toString(),
      },
      sessionId: session.id,
      page: {
        url: window.location.href,
        referrer: document.referrer,
        title: document.title,
      },
      device: {
        userAgent: navigator.userAgent,
      },
    }, config!);
  });
}

/**
 * Setup data attribute tracking
 */
function setupDataAttributeTracking(): void {
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (!target) return;
    
    // Check for data-track attribute
    const eventName = target.getAttribute('data-track');
    if (!eventName) return;
    
    const session = getOrCreateSession();
    updateSessionActivity();
    
    const properties: EventProperties = {};
    
    // Extract all data-track-* attributes
    Array.from(target.attributes).forEach(attr => {
      if (attr.name.startsWith('data-track-')) {
        const key = attr.name.replace('data-track-', '');
        properties[key] = attr.value;
      }
    });
    
    trackEvent({
      eventName,
      properties,
      sessionId: session.id,
      page: {
        url: window.location.href,
        referrer: document.referrer,
        title: document.title,
      },
      device: {
        userAgent: navigator.userAgent,
      },
    }, config!);
  });
}

