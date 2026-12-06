import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar, Box, Button, Card, Chip, CircularProgress, Divider, Stack, Typography } from "@mui/material";
import { LogOut, RefreshCw } from "lucide-react";
import { API_BASE } from "@/api/config";
import { checkHealth } from "@/api/upload";
import { initials } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { logoutAdmin } from "@/redux/slices/Auth";
import { templatesApi } from "@/redux/templatesApi";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 0.5, sm: 2 }} sx={{ py: 1.5 }}>
      <Typography sx={{ width: 200, flexShrink: 0, fontSize: 14, color: "text.secondary" }}>{label}</Typography>
      <Box sx={{ fontSize: 14, minWidth: 0, wordBreak: "break-all" }}>{children}</Box>
    </Stack>
  );
}

export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const admin = useAppSelector((s) => s.auth.admin);
  const [health, setHealth] = useState<"idle" | "checking" | "up" | "down">("idle");

  const ping = async () => {
    setHealth("checking");
    setHealth((await checkHealth()) ? "up" : "down");
  };

  return (
    <Stack spacing={3} sx={{ maxWidth: 860 }}>
      <Box>
        <Typography variant="h3" sx={{ fontSize: { xs: 24, sm: 28 } }}>
          Settings
        </Typography>
        <Typography sx={{ color: "text.secondary", mt: 0.5 }}>Your account and how this dashboard connects to CantoX.</Typography>
      </Box>

      <Card sx={{ p: 3 }}>
        <Typography sx={{ fontWeight: 600, mb: 2 }}>Account</Typography>
        <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
          <Avatar sx={{ width: 56, height: 56, bgcolor: "secondary.main", fontWeight: 600 }}>
            {initials(admin?.name || admin?.email || "Admin") || "A"}
          </Avatar>
          <Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Typography sx={{ fontWeight: 600 }}>{admin?.name || "CantoX admin"}</Typography>
              {admin?.status && <Chip size="small" color={admin.status === "active" ? "success" : "warning"} label={admin.status[0]!.toUpperCase() + admin.status.slice(1)} />}
            </Stack>
            <Typography sx={{ fontSize: 14, color: "text.secondary" }}>{admin?.email}</Typography>
          </Box>
        </Stack>
        <Divider sx={{ my: 2.5 }} />
        <Button
          color="error"
          variant="outlined"
          startIcon={<LogOut size={16} />}
          onClick={async () => {
            await dispatch(logoutAdmin());
            dispatch(templatesApi.util.resetApiState());
            navigate("/login", { replace: true });
          }}
        >
          Sign out
        </Button>
      </Card>

      <Card sx={{ p: 3 }}>
        <Typography sx={{ fontWeight: 600, mb: 1 }}>Backend connection</Typography>
        <Row label="API base">{API_BASE.startsWith("/") ? `${window.location.origin}${API_BASE} (dev proxy)` : API_BASE}</Row>
        <Divider />
        <Row label="Status">
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
            {health === "up" && <Chip size="small" color="success" label="Reachable" />}
            {health === "down" && <Chip size="small" color="error" label="Unreachable" />}
            <Button size="small" variant="outlined" onClick={ping} disabled={health === "checking"} startIcon={health === "checking" ? <CircularProgress size={14} /> : <RefreshCw size={14} />}>
              {health === "checking" ? "Checking (can take ~40s if asleep)" : "Check connection"}
            </Button>
          </Stack>
        </Row>
      </Card>
    </Stack>
  );
}
