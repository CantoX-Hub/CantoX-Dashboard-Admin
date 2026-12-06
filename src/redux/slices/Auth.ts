import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { authService } from "@/api/auth";
import { getErrorMessage } from "@/api/client";
import type { AdminProfile, AuthStatus, LoginCredentials } from "@/types";

interface AuthState {
  /** "checking": asking GET /admin/auth/me whether the cookies are still valid */
  status: AuthStatus;
  admin: AdminProfile | null;
  error: string | null;
}

const initialState: AuthState = {
  status: "checking",
  admin: null,
  error: null,
};

/** Runs once on page load. Signed out (no error) on 401; suspended accounts get the backend's message */
export const fetchCurrentAdmin = createAsyncThunk<AdminProfile | null, void, { rejectValue: string }>(
  "auth/me",
  async (_, { rejectWithValue }) => {
    try {
      return await authService.me();
    } catch (e) {
      if (axios.isAxiosError(e) && e.response?.status === 401) return null;
      return rejectWithValue(getErrorMessage(e, "We couldn't confirm your session. Please sign in again."));
    }
  },
);

export const loginAdmin = createAsyncThunk<AdminProfile, LoginCredentials, { rejectValue: string }>(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      return await authService.login(credentials);
    } catch (e) {
      return rejectWithValue(getErrorMessage(e, "We couldn't sign you in. Please try again."));
    }
  },
);

export const logoutAdmin = createAsyncThunk("auth/logout", async () => {
  try {
    await authService.logout();
  } catch {
    /* sign out locally even if the server call fails */
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    /** The refresh token was rejected mid-session */
    sessionExpired(state) {
      if (state.status === "authenticated") state.error = "Your session has ended. Sign in again.";
      state.status = "unauthenticated";
      state.admin = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentAdmin.pending, (state) => {
        state.status = "checking";
      })
      .addCase(fetchCurrentAdmin.fulfilled, (state, { payload }) => {
        state.admin = payload;
        state.status = payload ? "authenticated" : "unauthenticated";
      })
      .addCase(fetchCurrentAdmin.rejected, (state, { payload }) => {
        state.admin = null;
        state.status = "unauthenticated";
        state.error = payload ?? null;
      })
      .addCase(loginAdmin.pending, (state) => {
        state.error = null;
      })
      .addCase(loginAdmin.fulfilled, (state, { payload }) => {
        state.admin = payload;
        state.status = "authenticated";
        state.error = null;
      })
      .addCase(loginAdmin.rejected, (state, { payload }) => {
        state.error = payload ?? "We couldn't sign you in. Please try again.";
      })
      .addCase(logoutAdmin.fulfilled, (state) => {
        state.admin = null;
        state.status = "unauthenticated";
        state.error = null;
      });
  },
});

export const { sessionExpired, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
