import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { authService } from "@/api/auth";
import { getErrorMessage } from "@/api/client";
import type { AuthStatus } from "@/types";

interface AuthState {
  /** "checking": confirming the session cookies with the backend */
  status: AuthStatus;
  error: string | null;
}

const initialState: AuthState = {
  status: "checking",
  error: null,
};

/** Runs on page load and after the Google redirect */
export const checkSession = createAsyncThunk<boolean, void, { rejectValue: string }>(
  "auth/checkSession",
  async (_, { rejectWithValue }) => {
    try {
      return await authService.checkSession();
    } catch (e) {
      return rejectWithValue(getErrorMessage(e, "We couldn't confirm your session. Please try again."));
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
    sessionExpired(state) {
      state.status = "unauthenticated";
      state.error = "Your session has ended. Sign in again.";
    },
    setAuthError(state, { payload }: { payload: string | null }) {
      state.error = payload;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkSession.pending, (state) => {
        state.status = "checking";
      })
      .addCase(checkSession.fulfilled, (state, { payload }) => {
        state.status = payload ? "authenticated" : "unauthenticated";
        if (payload) state.error = null;
      })
      .addCase(checkSession.rejected, (state, { payload }) => {
        state.status = "unauthenticated";
        state.error = payload ?? null;
      })
      .addCase(logoutAdmin.fulfilled, (state) => {
        state.status = "unauthenticated";
        state.error = null;
      });
  },
});

export const { sessionExpired, setAuthError, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
