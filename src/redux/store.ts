import { configureStore } from "@reduxjs/toolkit";
import { SESSION_EXPIRED } from "@/api/client";
import authReducer, { sessionExpired } from "./slices/Auth";
import { templatesApi } from "./templatesApi";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [templatesApi.reducerPath]: templatesApi.reducer,
  },
  middleware: (getDefault) => getDefault().concat(templatesApi.middleware),
});

// The HTTP client can't import the store (circular), so it signals with an event
window.addEventListener(SESSION_EXPIRED, () => {
  store.dispatch(sessionExpired());
  store.dispatch(templatesApi.util.resetApiState());
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
