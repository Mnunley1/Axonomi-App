/**
 * Session management using localStorage
 */

const SESSION_KEY = 'axonomi_session_id';
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes

export interface Session {
  id: string;
  startedAt: number;
  lastActivity: number;
}

/**
 * Get or create a session
 */
export function getOrCreateSession(): Session {
  const stored = localStorage.getItem(SESSION_KEY);
  const now = Date.now();

  if (stored) {
    try {
      const session: Session = JSON.parse(stored);
      // Check if session has expired
      if (now - session.lastActivity < SESSION_TIMEOUT) {
        // Update last activity
        session.lastActivity = now;
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        return session;
      }
    } catch (e) {
      // Invalid session data, create new one
    }
  }

  // Create new session
  const newSession: Session = {
    id: generateSessionId(),
    startedAt: now,
    lastActivity: now,
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
  return newSession;
}

/**
 * Update session activity
 */
export function updateSessionActivity(): void {
  const session = getOrCreateSession();
  session.lastActivity = Date.now();
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

/**
 * Generate a unique session ID
 */
function generateSessionId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
}

