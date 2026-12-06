import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import { API_BASE } from "./config";

/** Fired when the session can't be refreshed; the auth slice signs the admin out */
export const SESSION_EXPIRED = "cantox-admin:session-expired";

/** Auth lives in httpOnly cookies set by the backend; withCredentials sends them */
export const http = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  timeout: 60_000, // the backend can take ~40s to wake on Render's free plan
});

const NO_REFRESH = ["/admin/auth/login", "/admin/auth/refresh", "/admin/auth/logout"];

// Parallel 401s share one refresh call
let refreshing: Promise<boolean> | null = null;

/**
 * POST /admin/auth/refresh rotates the admin cookies.
 * Resolves false on 401/403 (no valid session or suspended); network errors and 5xx reject.
 */
function refreshSession(): Promise<boolean> {
  refreshing ??= http
    .post("/admin/auth/refresh")
    .then(() => true)
    .catch((e: unknown) => {
      if (axios.isAxiosError(e) && (e.response?.status === 401 || e.response?.status === 403)) return false;
      throw e;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

http.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as (AxiosRequestConfig & { _retried?: boolean }) | undefined;
  if (error.response?.status !== 401 || !config || config._retried || NO_REFRESH.includes(config.url ?? "")) {
    throw error;
  }
  config._retried = true;
  if (await refreshSession().catch(() => false)) return http(config);
  window.dispatchEvent(new Event(SESSION_EXPIRED));
  throw error;
});

/** Accepts both `{ data: T }` envelopes and bare bodies */
export function unwrap<T>(body: unknown): T {
  if (body && typeof body === "object" && !Array.isArray(body) && "data" in body) {
    return (body as { data: T }).data;
  }
  return body as T;
}

export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const res = await http.request(config);
  return unwrap<T>(res.data);
}

/** Backend errors look like { error: { code, message } }; validation errors send message as an array */
export function getErrorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return error.code === "ECONNABORTED"
        ? "The server took too long to respond. It may be waking up, try again in a moment."
        : "We couldn't reach the server. Check your connection and try again.";
    }
    const data = error.response.data as { message?: unknown; error?: { message?: unknown } } | undefined;
    const message = data?.error?.message ?? data?.message;
    if (typeof message === "string" && message) return message;
    if (Array.isArray(message) && message.length) return message.join(" ");
    if (error.response.status === 401) return "Your session has ended. Sign in again.";
    if (error.response.status === 403) return "Your account doesn't have permission to do that.";
    if (error.response.status === 404) return "Not found.";
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
