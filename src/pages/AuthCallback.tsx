import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Box, CircularProgress, Typography } from "@mui/material";
import { takeReturnPath } from "@/lib/returnPath";
import { useAppDispatch } from "@/redux/hooks";
import { checkSession, setAuthError } from "@/redux/slices/Auth";

/**
 * Google sign-in lands here: the backend sets the admin cookies and redirects to
 * {ADMIN_FRONTEND_URL}/auth/callback. A refresh confirms the cookies arrived.
 */
export default function AuthCallback() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return; // StrictMode runs effects twice in development
    started.current = true;

    const providerError = params.get("error") ?? params.get("message");
    if (providerError) {
      dispatch(setAuthError(providerError));
      navigate("/login", { replace: true });
      return;
    }

    dispatch(checkSession())
      .unwrap()
      .then((ok) => {
        if (ok) return navigate(takeReturnPath(), { replace: true });
        dispatch(setAuthError("Google sign-in didn't finish. Make sure you use an approved admin account, then try again."));
        navigate("/login", { replace: true });
      })
      .catch(() => navigate("/login", { replace: true })); // the slice already holds the error
  }, [dispatch, navigate, params]);

  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", textAlign: "center" }} aria-busy="true">
      <Box>
        <CircularProgress />
        <Typography sx={{ mt: 2, color: "text.secondary", fontSize: 14 }}>Finishing sign in…</Typography>
      </Box>
    </Box>
  );
}
