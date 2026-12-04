const origin = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

/** Empty origin → same-origin /api/v1, proxied by vite.config.ts in development so auth cookies stay first-party */
export const API_BASE = `${origin}/api/v1`;
