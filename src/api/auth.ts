import { API_BASE } from "./config";
import { refreshSession, request } from "./client";

/** Full-page redirect: the backend runs the Google OAuth flow, sets the admin cookies and sends the browser to /auth/callback */
export const GOOGLE_AUTH_URL = `${API_BASE}/admin/auth/google`;

export const authService = {
  /**
   * There is no admin /me endpoint, so a successful refresh is how we confirm
   * the session cookies are valid (on page load and after the Google redirect).
   */
  checkSession: () => refreshSession(),

  logout: () => request<void>({ url: "/admin/auth/logout", method: "POST" }),
};
