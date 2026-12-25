declare global {
  interface Window {
    umami?: { track: (event: string, data?: Record<string, string | number>) => void };
  }
}

/**
 * Sends one named event to Umami. Silent when the script is missing or blocked
 * (ad blocker, "Do Not Track"), because measuring must never break the app.
 */
export function track(event: string, data?: Record<string, string | number>) {
  try {
    window.umami?.track(event, data);
  } catch {
    // Analytics are optional.
  }
}
