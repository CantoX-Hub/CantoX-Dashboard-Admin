import { useEffect, useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Alert, Box, Button, CircularProgress, IconButton, InputAdornment, Stack, TextField, Typography } from "@mui/material";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { checkHealth } from "@/api/upload";
import logo from "@/assets/canto-logo.svg";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { clearAuthError, loginAdmin } from "@/redux/slices/Auth";
import { tokens } from "@/theme/theme";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Field = "email" | "password";

function validate(email: string, password: string): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {};
  if (!email.trim()) errors.email = "Enter your email address.";
  else if (!EMAIL_RE.test(email.trim())) errors.email = "Enter a valid email address.";
  if (!password) errors.password = "Enter your password.";
  return errors;
}

/** Only same-app paths, never back to the login page */
function safeReturnPath(from: unknown): string {
  return typeof from === "string" && from.startsWith("/") && !from.startsWith("//") && !from.startsWith("/login") ? from : "/";
}

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { status, error } = useAppSelector((s) => s.auth);
  const returnTo = safeReturnPath((location.state as { from?: string } | null)?.from);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState<Record<Field, boolean>>({ email: false, password: false });
  const [submitting, setSubmitting] = useState(false);

  // The backend sleeps when idle; start waking it while the admin types
  useEffect(() => {
    void checkHealth();
  }, []);

  if (status === "authenticated" && !submitting) return <Navigate to={returnTo} replace />;

  const errors = validate(email, password);
  const showError = (f: Field) => (touched[f] ? errors[f] : undefined);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (Object.keys(errors).length) return;

    setSubmitting(true);
    const result = await dispatch(loginAdmin({ email: email.trim().toLowerCase(), password }));
    setSubmitting(false);

    if (loginAdmin.fulfilled.match(result)) {
      toast.success(`Welcome back${result.payload.name ? `, ${result.payload.name.split(" ")[0]}` : ""}`);
      navigate(returnTo, { replace: true });
    } else {
      setPassword("");
    }
  };

  const checking = status === "checking";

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
          background: `radial-gradient(circle at 18% 18%, rgba(201,149,50,.22), transparent 42%), radial-gradient(circle at 85% 90%, rgba(201,149,50,.12), transparent 40%), ${tokens.brand.primary}`,
        }}
      >
        <Box component="img" src={logo} alt="Canto" sx={{ width: 110, height: "auto", alignSelf: "flex-start" }} />
        <Box sx={{ maxWidth: 440 }}>
          <Typography component="h2" sx={{ fontFamily: '"Cal Sans", "DM Sans", sans-serif', fontSize: 42, fontWeight: 400, lineHeight: 1.12 }}>
            Design the templates every celebration starts from.
          </Typography>
          <Typography sx={{ mt: 2, color: "rgba(255,255,255,.72)", fontSize: 15.5 }}>
            Create wedding templates, manage what's free or premium, and publish them to the CantoX library.
          </Typography>
        </Box>
        <Typography sx={{ fontSize: 12.5, color: "rgba(255,255,255,.5)" }}>CantoX Super Admin</Typography>
      </Box>

      {/* Sign in */}
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", px: 2, py: 6 }}>
        <Box sx={{ width: "100%", maxWidth: 400 }}>
          <Box sx={{ display: { xs: "inline-flex", md: "none" }, mb: 4, px: 1.5, py: 1.25, borderRadius: 2, bgcolor: tokens.brand.primary }}>
            <Box component="img" src={logo} alt="Canto" sx={{ width: 84, height: "auto" }} />
          </Box>
          <Typography variant="h3" component="h1" sx={{ fontSize: 30 }}>
            Admin sign in
          </Typography>
          <Typography sx={{ color: "text.secondary", mt: 0.75, mb: 4, fontSize: 14.5 }}>
            Sign in with your CantoX admin email and password.
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => dispatch(clearAuthError())}>
              {error}
            </Alert>
          )}

          <Box component="form" noValidate onSubmit={onSubmit}>
            <Stack spacing={2.5}>
              <TextField
                label="Email"
                type="email"
                name="email"
                autoComplete="username"
                autoFocus
                fullWidth
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                error={!!showError("email")}
                helperText={showError("email")}
                disabled={submitting}
                slotProps={{ input: { startAdornment: <InputAdornment position="start"><Mail size={17} /></InputAdornment> } }}
              />
              <TextField
                label="Password"
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                fullWidth
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                error={!!showError("password")}
                helperText={showError("password")}
                disabled={submitting}
                slotProps={{
                  input: {
                    startAdornment: <InputAdornment position="start"><Lock size={17} /></InputAdornment>,
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          edge="end"
                          size="small"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          onClick={() => setShowPassword((v) => !v)}
                          onMouseDown={(e) => e.preventDefault()}
                        >
                          {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={submitting || checking}
                startIcon={submitting || checking ? <CircularProgress size={16} color="inherit" /> : undefined}
                sx={{ py: 1.4 }}
              >
                {checking ? "Checking your session…" : submitting ? "Signing in…" : "Sign in"}
              </Button>
            </Stack>
          </Box>

          <Typography sx={{ mt: 3, fontSize: 12.5, color: "text.secondary", textAlign: "center" }}>
            No account or locked out? Ask a super admin for access.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
