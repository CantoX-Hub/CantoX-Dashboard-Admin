import { request } from "./client";
import type { AdminProfile, LoginCredentials } from "@/types";

/** Login answers { message, admin }; accept a bare profile too in case the envelope changes */
function pickAdmin(body: AdminProfile | { admin: AdminProfile }): AdminProfile {
  return "admin" in body ? body.admin : body;
}

export const authService = {
  /** Sets the httpOnly admin cookies and returns the profile */
  login: async (credentials: LoginCredentials) =>
    pickAdmin(await request<AdminProfile | { admin: AdminProfile }>({ url: "/admin/auth/login", method: "POST", data: credentials })),

  /** Current admin. A 401 here goes through the shared refresh in client.ts first */
  me: async () => pickAdmin(await request<AdminProfile | { admin: AdminProfile }>({ url: "/admin/auth/me" })),

  logout: () => request<void>({ url: "/admin/auth/logout", method: "POST" }),
};
