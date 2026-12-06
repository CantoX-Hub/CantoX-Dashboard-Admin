import { useNavigate } from "react-router-dom";
import { Alert, Box, Button, Card, Skeleton, Stack, Typography } from "@mui/material";
import { Plus } from "lucide-react";
import { StatusChip } from "@/components/common/fields";
import { imageBackground } from "@/lib/assets";
import { designStatus } from "@/lib/designSchemas";
import { timeAgo } from "@/lib/format";
import { errorMessage, useGetTemplatesQuery } from "@/redux/templatesApi";

function StatTile({ label, value, caption, loading }: { label: string; value: number; caption: string; loading: boolean }) {
  return (
    <Card sx={{ p: 2.5 }}>
      <Typography sx={{ fontSize: 13.5, color: "text.secondary", fontWeight: 500 }}>{label}</Typography>
      {loading ? (
        <Skeleton width={60} height={44} />
      ) : (
        <Typography sx={{ fontSize: 34, fontWeight: 700, lineHeight: 1.2, mt: 0.5 }}>{value}</Typography>
      )}
      <Typography sx={{ fontSize: 12.5, color: "text.secondary", mt: 0.5 }}>{caption}</Typography>
    </Card>
  );
}

export default function Overview() {
  const navigate = useNavigate();
  const { data = [], isLoading, isError, error, refetch } = useGetTemplatesQuery();

  const active = data.filter((t) => t.status === "active");
  const drafts = data.filter((t) => t.status === "draft").length;
  const premium = active.filter((t) => t.isPremium).length;
  // What couples actually see: active, with a website design (unfinished designs can't be published)
  const inLibrary = active.filter((t) => designStatus(t).kind !== "none");
  const needsAttention = active.filter((t) => designStatus(t).kind !== "ok").length;
  const recent = data.slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6);

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ justifyContent: "space-between", alignItems: { md: "center" } }}>
        <Box>
          <Typography variant="h3" sx={{ fontSize: { xs: 24, sm: 28 } }}>
            Welcome back
          </Typography>
          <Typography sx={{ color: "text.secondary", mt: 0.5 }}>Manage the wedding templates couples build their celebrations on.</Typography>
        </Box>
        <Button variant="contained" startIcon={<Plus size={18} />} onClick={() => navigate("/templates/new")} sx={{ alignSelf: { xs: "flex-start", md: "auto" } }}>
          New template
        </Button>
      </Stack>

      {isError && (
        <Alert severity="error" action={<Button onClick={() => refetch()}>Retry</Button>}>
          {errorMessage(error, "Could not load templates.")}
        </Alert>
      )}

      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" } }}>
        <StatTile loading={isLoading} label="Total templates" value={data.length} caption="Draft, active and retired" />
        <StatTile
          loading={isLoading}
          label="In the library"
          value={inLibrary.length}
          caption={needsAttention ? `${needsAttention} active need attention` : "Active with a website design"}
        />
        <StatTile loading={isLoading} label="Drafts" value={drafts} caption="Not in the library yet" />
        <StatTile loading={isLoading} label="Premium" value={premium} caption={`${active.length - premium} active free templates`} />
      </Box>

      <Card sx={{ p: 2.5 }}>
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
          <Typography sx={{ fontWeight: 600 }}>Recently updated</Typography>
          <Button size="small" onClick={() => navigate("/templates")}>View all</Button>
        </Stack>
        {isLoading
          ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} height={56} />)
          : recent.map((t) => (
              <Box
                key={t.id}
                component="button"
                type="button"
                onClick={() => navigate(`/templates/${t.id}/edit`)}
                sx={{ width: "100%", display: "flex", alignItems: "center", gap: 1.5, py: 1.25, px: 1, border: 0, borderRadius: 2, bgcolor: "transparent", cursor: "pointer", font: "inherit", color: "inherit", textAlign: "left", "&:hover": { bgcolor: "#F6F6F8" } }}
              >
                <Box sx={{ width: 64, height: 40, borderRadius: 1.5, flexShrink: 0, background: imageBackground(t.desktopBanner, "linear-gradient(150deg, #060D18, #C99532)") }} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography noWrap sx={{ fontWeight: 600, fontSize: 14 }}>{t.name}</Typography>
                  <Typography noWrap sx={{ fontSize: 12, color: "text.secondary" }}>
                    {t.isPremium ? "Premium" : "Free"} · updated {timeAgo(t.updatedAt)}
                  </Typography>
                </Box>
                <StatusChip status={t.status} />
              </Box>
            ))}
        {!isLoading && recent.length === 0 && <Typography sx={{ color: "text.secondary", fontSize: 14, py: 2 }}>No templates yet.</Typography>}
      </Card>
    </Stack>
  );
}
