/** Facts about the site that more than one place needs. */
export const SITE = {
  name: "Peniche Surf & Mar",
  /** Umami Cloud website id (public: it is visible in every page's source anyway). */
  umamiWebsiteId: "56269655-87cf-4684-a333-db97a383e33a",
  umamiScript: "https://cloud.umami.is/script.js",
  /**
   * Where visitors can send privacy requests (access, deletion...). Shown on the privacy
   * page. If it is emptied, the page points to the contact form instead.
   */
  contactEmail: "ruilopescosta90@gmail.com",
  /** Day the privacy text was last changed (YYYY-MM-DD). */
  privacyUpdated: "2026-12-24",
} as const;
