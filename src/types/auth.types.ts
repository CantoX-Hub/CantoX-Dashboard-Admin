export type AuthStatus = "checking" | "authenticated" | "unauthenticated";

export interface AdminProfile {
  id: string;
  email: string;
  name: string;
  status: string; // "active" | "suspended"
}

export interface LoginCredentials {
  email: string;
  password: string;
}
