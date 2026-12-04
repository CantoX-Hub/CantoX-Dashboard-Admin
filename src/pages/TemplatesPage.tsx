import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  IconButton,
  InputAdornment,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Skeleton,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { CircleCheck, CircleOff, Crown, MoreVertical, Pencil, Plus, Search } from "lucide-react";
import toast from "react-hot-toast";
import { StatusChip, TierChip } from "@/components/common/fields";
import { useReason } from "@/components/common/ReasonDialog";
import { imageBackground } from "@/lib/assets";
import { timeAgo } from "@/lib/format";
import { errorMessage, useDeactivateTemplateMutation, useGetTemplatesQuery, useUpdateTemplateMutation } from "@/redux/templatesApi";
import type { Template, TemplateStatusFilter, TemplateTierFilter } from "@/types";

const placeholder = "linear-gradient(150deg, #1B274B, #C98D2A)";

function RowActions({ template: t, onEdit, onToggleActive, onTogglePremium }: { template: Template; onEdit: () => void; onToggleActive: () => void; onTogglePremium: () => void }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const run = (fn: () => void) => () => {
    setAnchor(null);
    fn();
  };
  return (
    <>
      <IconButton size="small" aria-label={`Actions for ${t.name}`} onClick={(e) => setAnchor(e.currentTarget)}>
        <MoreVertical size={18} />
      </IconButton>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }} transformOrigin={{ vertical: "top", horizontal: "right" }}>
        <MenuItem onClick={run(onEdit)} sx={{ minWidth: 200 }}>
          <ListItemIcon><Pencil size={16} /></ListItemIcon>
          <ListItemText slotProps={{ primary: { sx: { fontSize: 14 } } }}>Edit</ListItemText>
        </MenuItem>
        <MenuItem onClick={run(onTogglePremium)}>
          <ListItemIcon><Crown size={16} /></ListItemIcon>
          <ListItemText slotProps={{ primary: { sx: { fontSize: 14 } } }}>{t.isPremium ? "Make free" : "Make premium"}</ListItemText>
        </MenuItem>
        <MenuItem onClick={run(onToggleActive)} sx={{ color: t.active ? "error.main" : "success.main" }}>
          <ListItemIcon sx={{ color: "inherit" }}>{t.active ? <CircleOff size={16} /> : <CircleCheck size={16} />}</ListItemIcon>
          <ListItemText slotProps={{ primary: { sx: { fontSize: 14 } } }}>{t.active ? "Deactivate" : "Activate"}</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}

export default function TemplatesPage() {
  const navigate = useNavigate();
  const askReason = useReason();
  const { data = [], isLoading, isError, error, refetch } = useGetTemplatesQuery();
  const [updateTemplate] = useUpdateTemplateMutation();
  const [deactivateTemplate] = useDeactivateTemplateMutation();

  const [status, setStatus] = useState<TemplateStatusFilter>("all");
  const [tier, setTier] = useState<TemplateTierFilter>("all");
  const [search, setSearch] = useState("");

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data
      .filter(
        (t) =>
          (status === "all" || t.active === (status === "active")) &&
          (tier === "all" || t.isPremium === (tier === "premium")) &&
          (!q || t.name.toLowerCase().includes(q) || t.slug.includes(q) || t.description.toLowerCase().includes(q)),
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [data, status, tier, search]);

  const count = (s: TemplateStatusFilter) => (s === "all" ? data.length : data.filter((t) => t.active === (s === "active")).length);

  const toggleActive = async (t: Template) => {
    const reason = await askReason({
      title: `${t.active ? "Deactivate" : "Activate"} ${t.name}`,
      defaultReason: t.active ? "No longer offered to couples" : "Available to couples again",
      confirmLabel: t.active ? "Deactivate" : "Activate",
      danger: t.active,
    });
    if (!reason) return;
    const pending = t.active ? deactivateTemplate({ id: t.id, reason }).unwrap() : updateTemplate({ id: t.id, body: { active: true, reason } }).unwrap();
    await toast
      .promise(pending, {
        loading: t.active ? "Deactivating…" : "Activating…",
        success: `${t.name} is ${t.active ? "now hidden from couples" : "live for couples"}`,
        error: (e) => errorMessage(e, "Could not update the template."),
      })
      .catch(() => undefined);
  };

  const togglePremium = async (t: Template) => {
    const reason = await askReason({
      title: t.isPremium ? `Make ${t.name} free` : `Make ${t.name} premium`,
      defaultReason: t.isPremium ? "Moved to the free tier" : "Moved to the premium tier",
      confirmLabel: "Save",
    });
    if (!reason) return;
    await toast
      .promise(updateTemplate({ id: t.id, body: { isPremium: !t.isPremium, reason } }).unwrap(), {
        loading: "Saving…",
        success: `${t.name} is now ${t.isPremium ? "free" : "premium"}`,
        error: (e) => errorMessage(e, "Could not update the template."),
      })
      .catch(() => undefined);
  };

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "space-between", alignItems: { sm: "center" } }}>
        <Box>
          <Typography variant="h3" sx={{ fontSize: { xs: 26, sm: 30 } }}>
            Templates
          </Typography>
          <Typography sx={{ color: "text.secondary", mt: 0.5 }}>Active templates appear in every couple's template library.</Typography>
        </Box>
        <Button variant="contained" startIcon={<Plus size={18} />} onClick={() => navigate("/templates/new")} sx={{ alignSelf: { xs: "flex-start", sm: "auto" } }}>
          New template
        </Button>
      </Stack>

      <Card sx={{ overflow: "hidden" }}>
        <Box sx={{ px: 2, pt: 1 }}>
          <Tabs value={status} onChange={(_, v) => setStatus(v)} variant="scrollable" sx={{ borderBottom: "1px solid", borderColor: "divider" }}>
            {(["all", "active", "inactive"] as const).map((s) => (
              <Tab key={s} value={s} label={`${s[0]!.toUpperCase() + s.slice(1)} (${count(s)})`} sx={{ fontSize: 13.5 }} />
            ))}
          </Tabs>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ py: 2 }}>
            <TextField
              size="small"
              placeholder="Search by name, slug or description"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ flex: 1 }}
              slotProps={{ input: { startAdornment: <InputAdornment position="start"><Search size={16} /></InputAdornment> } }}
            />
            <TextField select size="small" label="Tier" value={tier} onChange={(e) => setTier(e.target.value as TemplateTierFilter)} sx={{ minWidth: 160 }}>
              <MenuItem value="all">All tiers</MenuItem>
              <MenuItem value="free">Free</MenuItem>
              <MenuItem value="premium">Premium</MenuItem>
            </TextField>
          </Stack>
        </Box>

        {isError ? (
          <Alert severity="error" sx={{ m: 2 }} action={<Button onClick={() => refetch()}>Retry</Button>}>
            {errorMessage(error, "Could not load templates.")}
          </Alert>
        ) : (
          <TableContainer>
            <Table sx={{ minWidth: { md: 760 } }}>
              <TableHead>
                <TableRow sx={{ "& th": { fontSize: 12.5, fontWeight: 600, color: "text.secondary", bgcolor: "#F8F9FB" } }}>
                  <TableCell>Template</TableCell>
                  <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>Tier</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>Updated</TableCell>
                  <TableCell align="right" sx={{ width: 56 }} />
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading
                  ? Array.from({ length: 4 }, (_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={5}>
                          <Skeleton height={48} />
                        </TableCell>
                      </TableRow>
                    ))
                  : list.map((t) => (
                      <TableRow key={t.id} hover sx={{ cursor: "pointer", opacity: t.active ? 1 : 0.75 }} onClick={() => navigate(`/templates/${t.id}/edit`)}>
                        <TableCell sx={{ maxWidth: 0, width: "100%" }}>
                          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0 }}>
                            <Box sx={{ width: 72, height: 44, borderRadius: 1.5, flexShrink: 0, background: imageBackground(t.desktopBanner, placeholder), border: "1px solid", borderColor: "divider" }} />
                            <Box sx={{ minWidth: 0 }}>
                              <Typography noWrap sx={{ fontWeight: 600, fontSize: 14 }}>{t.name}</Typography>
                              <Typography noWrap sx={{ fontSize: 12.5, color: "text.secondary" }}>
                                /{t.slug} · {t.description}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>
                          <TierChip premium={t.isPremium} />
                        </TableCell>
                        <TableCell>
                          <StatusChip active={t.active} />
                        </TableCell>
                        <TableCell sx={{ display: { xs: "none", sm: "table-cell" }, whiteSpace: "nowrap", fontSize: 13, color: "text.secondary" }}>{timeAgo(t.updatedAt)}</TableCell>
                        <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                          <RowActions
                            template={t}
                            onEdit={() => navigate(`/templates/${t.id}/edit`)}
                            onToggleActive={() => toggleActive(t)}
                            onTogglePremium={() => togglePremium(t)}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {!isLoading && !isError && list.length === 0 && (
          <Box sx={{ p: 6, textAlign: "center" }}>
            <Typography sx={{ fontWeight: 600 }}>{data.length ? "No templates match these filters" : "No templates yet"}</Typography>
            <Typography sx={{ color: "text.secondary", fontSize: 14, mt: 0.5, mb: 2 }}>
              {data.length ? "Try another search or filter." : "Create the first template couples can pick from."}
            </Typography>
            {!data.length && (
              <Button variant="contained" startIcon={<Plus size={18} />} onClick={() => navigate("/templates/new")}>
                New template
              </Button>
            )}
          </Box>
        )}
      </Card>
    </Stack>
  );
}
