import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Alert, Box, Button, CircularProgress, Typography } from "@mui/material";
import { GOOGLE_AUTH_URL } from "@/api/auth";
import { checkHealth } from "@/api/upload";
import logo from "@/assets/canto.svg";
import { saveReturnPath } from "@/lib/returnPath";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { clearAuthError } from "@/redux/slices/Auth";
import { tokens } from "@/theme/theme";

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector((s) => s.auth);
  const location = useLocation();
  const [redirecting, setRedirecting] = useState(false);
  const from = (location.state as { from?: string } | null)?.from;

  // The backend sleeps when idle; start waking it before the admin clicks
  useEffect(() => {
    void checkHealth();
  }, []);

  if (status === "authenticated") return <Navigate to={from ?? "/"} replace />;

  const signIn = () => {
    dispatch(clearAuthError());
    saveReturnPath(from);
    setRedirecting(true);
    window.location.assign(GOOGLE_AUTH_URL);
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "grid", gridTemplateColumns: { xs: "1fr", md: "1.05fr 1fr" }, bgcolor: "background.paper" }}>
      {/* Brand panel */}
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "space-between",
          p: 6,
          color: "#fff",
          background: `radial-gradient(circle at 20% 20%, rgba(201,141,42,.28), transparent 45%), linear-gradient(160deg, ${tokens.brand.primary} 0%, #121C38 60%, #1B274B 100%)`,
        }}
      >
        <Box component="img" src={logo} alt="CantoX" sx={{ height: 36, width: "auto", alignSelf: "flex-start" }} />
        <Box sx={{ maxWidth: 440 }}>
          <Typography sx={{ fontFamily: '"Fraunces", serif', fontSize: 40, fontWeight: 600, lineHeight: 1.15 }}>
            Design the templates every celebration starts from.
          </Typography>
          <Typography sx={{ mt: 2, color: "rgba(255,255,255,.72)", fontSize: 15.5 }}>
            Create wedding templates, choose what couples can personalise, and publish them to the CantoX library.
          </Typography>
        </Box>
        <Typography sx={{ fontSize: 12.5, color: "rgba(255,255,255,.5)" }}>CantoX Super Admin</Typography>
      </Box>

      {/* Sign in */}
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", px: 2, py: 6 }}>
        <Box sx={{ width: "100%", maxWidth: 400 }}>
          <Box sx={{ display: { xs: "inline-flex", md: "none" }, mb: 4, px: 1.5, py: 1, borderRadius: 2, bgcolor: tokens.brand.primary }}>
            <Box component="img" src={logo} alt="CantoX" sx={{ height: 24 }} />
          </Box>
          <Typography variant="h3" sx={{ fontSize: 30 }}>
            Admin sign in
          </Typography>
          <Typography sx={{ color: "text.secondary", mt: 0.75, mb: 4, fontSize: 14.5 }}>
            Continue with the Google account that has CantoX admin access.
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => dispatch(clearAuthError())}>
              {error}
            </Alert>
          )}

          <Button
            variant="outlined"
            fullWidth
            size="large"
            onClick={signIn}
            disabled={redirecting || status === "checking"}
            startIcon={redirecting || status === "checking" ? <CircularProgress size={16} color="inherit" /> : <GoogleMark />}
            sx={{ py: 1.4, color: "text.primary", borderColor: "divider", bgcolor: "background.paper", "&:hover": { bgcolor: "action.hover", borderColor: "divider" } }}
          >
            {status === "checking" ? "Checking your session…" : redirecting ? "Redirecting to Google…" : "Continue with Google"}
          </Button>
          <Typography sx={{ mt: 3, fontSize: 12.5, color: "text.secondary", textAlign: "center" }}>
            Only approved admin emails can sign in. Ask a super admin to add yours.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
