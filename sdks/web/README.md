# Axonomi Web SDK

Web SDK for tracking analytics events in your application.

## Installation

```bash
npm install @axonomi/web-sdk
```

## Quick Start

```javascript
import analytics from '@axonomi/web-sdk';

// Initialize
analytics.init({
  apiKey: 'your-api-key',
  organizationId: 'org_123',
  projectId: 'proj_456',
  teamId: 'team_789',
  autoTrack: {
    pageViews: true,
    clicks: true,
    forms: true,
    errors: true,
  },
});

// Track custom events
analytics.track('button_clicked', {
  buttonName: 'Sign Up',
  location: 'header',
});

// Identify users
analytics.identify('user_123', {
  email: 'user@example.com',
  name: 'John Doe',
});
```

## API Reference

### `init(config: AnalyticsConfig)`

Initialize the SDK with your configuration.

**Options:**
- `apiKey` (required): Your API key
- `organizationId` (required): Organization ID
- `projectId` (required): Project ID
- `teamId` (required): Team ID
- `userId` (optional): User ID (can be set later with `identify()`)
- `apiUrl` (optional): Custom API endpoint URL
- `autoTrack` (optional): Auto-tracking configuration
- `debug` (optional): Enable debug logging

### `track(eventName: string, properties?: EventProperties)`

Track a custom event.

```javascript
analytics.track('purchase_completed', {
  productId: 'prod_123',
  amount: 99.99,
  currency: 'USD',
});
```

### `identify(userId: string, traits?: EventProperties)`

Identify a user with traits.

```javascript
analytics.identify('user_123', {
  email: 'user@example.com',
  name: 'John Doe',
  plan: 'premium',
});
```

### `page(name?: string, properties?: EventProperties)`

Track a page view.

```javascript
analytics.page('Home', {
  category: 'landing',
});
```

### `batch(events: Array<{eventName: string, properties?: EventProperties}>)`

Track multiple events in a batch.

```javascript
analytics.batch([
  { eventName: 'event1', properties: { prop1: 'value1' } },
  { eventName: 'event2', properties: { prop2: 'value2' } },
]);
```

### `reset()`

Reset user identification.

```javascript
analytics.reset();
```

### `flush()`

Flush queued events (useful before page unload).

```javascript
window.addEventListener('beforeunload', () => {
  analytics.flush();
});
```

## Auto-Tracking

The SDK can automatically track:

- **Page Views**: Automatically tracks page views and SPA route changes
- **Clicks**: Tracks clicks on links and buttons (configurable selectors)
- **Forms**: Tracks form submissions
- **Errors**: Tracks JavaScript errors and unhandled promise rejections

### Configuration

```javascript
analytics.init({
  // ... other config
  autoTrack: {
    pageViews: true,        // Enable page view tracking (default: true)
    clicks: true,           // Enable click tracking (default: false)
    clickSelectors: ['a', 'button'], // CSS selectors for clicks
    forms: true,            // Enable form tracking (default: false)
    errors: true,          // Enable error tracking (default: true)
    spa: true,             // Enable SPA-aware routing (default: true)
  },
});
```

## Data Attribute Tracking

You can track events using HTML data attributes without writing JavaScript:

```html
<button data-track="button_clicked" data-track-button-name="Sign Up">
  Sign Up
</button>
```

The SDK will automatically track clicks on elements with `data-track` attributes and include all `data-track-*` attributes as event properties.

## Session Management

Sessions are automatically managed using localStorage. Sessions expire after 30 minutes of inactivity.

## Offline Support

Events are automatically queued when offline and retried when the connection is restored. The queue persists across page reloads using localStorage.

## TypeScript

The SDK is written in TypeScript and includes type definitions.

```typescript
import analytics, { AnalyticsConfig } from '@axonomi/web-sdk';

const config: AnalyticsConfig = {
  apiKey: 'your-api-key',
  // ... other config
};
```

## Build

```bash
npm run build
```

This creates:
- `dist/index.js` - UMD bundle
- `dist/index.esm.js` - ES module bundle
- `dist/index.d.ts` - TypeScript definitions

