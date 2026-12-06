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
import { Archive, CircleCheck, Crown, MoreVertical, Pencil, Plus, Search } from "lucide-react";
import toast from "react-hot-toast";
import { DesignChip, StatusChip, TierChip } from "@/components/common/fields";
import { useReason } from "@/components/common/ReasonDialog";
import { imageBackground } from "@/lib/assets";
import { timeAgo } from "@/lib/format";
import {
  errorMessage,
  useActivateTemplateMutation,
  useGetTemplatesQuery,
  useRetireTemplateMutation,
  useUpdateTemplateMutation,
} from "@/redux/templatesApi";
import type { Template, TemplateStatusFilter, TemplateTierFilter } from "@/types";

const placeholder = "linear-gradient(150deg, #060D18, #C99532)";

function RowActions({
  template: t,
  onEdit,
  onActivate,
  onRetire,
  onTogglePremium,
}: {
  template: Template;
  onEdit: () => void;
  onActivate: () => void;
  onRetire: () => void;
  onTogglePremium: () => void;
}) {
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
        {t.status === "draft" && (
          <MenuItem onClick={run(onActivate)} sx={{ color: "success.dark" }}>
            <ListItemIcon sx={{ color: "inherit" }}><CircleCheck size={16} /></ListItemIcon>
            <ListItemText slotProps={{ primary: { sx: { fontSize: 14 } } }}>Activate</ListItemText>
          </MenuItem>
        )}
        {t.status !== "retired" && (
          <MenuItem onClick={run(onRetire)} sx={{ color: "error.main" }}>
            <ListItemIcon sx={{ color: "inherit" }}><Archive size={16} /></ListItemIcon>
            <ListItemText slotProps={{ primary: { sx: { fontSize: 14 } } }}>Retire</ListItemText>
          </MenuItem>
        )}
      </Menu>
    </>
  );
}

export default function TemplatesPage() {
  const navigate = useNavigate();
  const askReason = useReason();
  const { data = [], isLoading, isError, error, refetch } = useGetTemplatesQuery();
  const [updateTemplate] = useUpdateTemplateMutation();
  const [activateTemplate] = useActivateTemplateMutation();
  const [retireTemplate] = useRetireTemplateMutation();

  const [status, setStatus] = useState<TemplateStatusFilter>("all");
  const [tier, setTier] = useState<TemplateTierFilter>("all");
  const [search, setSearch] = useState("");

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data
      .filter(
        (t) =>
          (status === "all" || t.status === status) &&
          (tier === "all" || t.isPremium === (tier === "premium")) &&
          (!q || t.name.toLowerCase().includes(q) || t.slug.includes(q) || t.description.toLowerCase().includes(q)),
      )
      // Library order, then newest
      .sort((a, b) => a.sortOrder - b.sortOrder || b.updatedAt.localeCompare(a.updatedAt));
  }, [data, status, tier, search]);

  const count = (s: TemplateStatusFilter) => (s === "all" ? data.length : data.filter((t) => t.status === s).length);

  const activate = async (t: Template) => {
    const reason = await askReason({ title: `Activate ${t.name}`, defaultReason: "Ready for couples", confirmLabel: "Activate" });
    if (!reason) return;
    await toast
      .promise(activateTemplate({ id: t.id, reason }).unwrap(), {
        loading: "Activating…",
        success: `${t.name} is now in the couples' library`,
        error: (e) => errorMessage(e, "Could not activate the template."),
      })
      .catch(() => undefined);
  };

  const retire = async (t: Template) => {
    const reason = await askReason({
      title: `Retire ${t.name}? This can't be undone.`,
      defaultReason: "No longer offered to couples",
      confirmLabel: "Retire",
      danger: true,
    });
    if (!reason) return;
    await toast
      .promise(retireTemplate({ id: t.id, reason }).unwrap(), {
        loading: "Retiring…",
        success: `${t.name} is retired. Sites already on it keep working.`,
        error: (e) => errorMessage(e, "Could not retire the template."),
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
          <Typography variant="h3" sx={{ fontSize: { xs: 24, sm: 28 } }}>
            Templates
          </Typography>
          <Typography sx={{ color: "text.secondary", mt: 0.5 }}>Active templates appear in the couples' library, in library order. New templates start as drafts.</Typography>
        </Box>
        <Button variant="contained" startIcon={<Plus size={18} />} onClick={() => navigate("/templates/new")} sx={{ alignSelf: { xs: "flex-start", sm: "auto" } }}>
          New template
        </Button>
      </Stack>

      <Card sx={{ overflow: "hidden" }}>
        <Box sx={{ px: 2, pt: 1 }}>
          <Tabs value={status} onChange={(_, v) => setStatus(v)} variant="scrollable" sx={{ borderBottom: "1px solid", borderColor: "divider" }}>
            {(["all", "draft", "active", "retired"] as const).map((s) => (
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
                <TableRow sx={{ "& th": { fontSize: 12.5, fontWeight: 600, color: "text.secondary", bgcolor: "#F6F6F8" } }}>
                  <TableCell>Template</TableCell>
                  <TableCell sx={{ display: { xs: "none", lg: "table-cell" } }}>Website design</TableCell>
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
                        <TableCell colSpan={6}>
                          <Skeleton height={48} />
                        </TableCell>
                      </TableRow>
                    ))
                  : list.map((t) => (
                      <TableRow key={t.id} hover sx={{ cursor: "pointer", opacity: t.status === "retired" ? 0.7 : 1 }} onClick={() => navigate(`/templates/${t.id}/edit`)}>
                        <TableCell sx={{ maxWidth: 0, width: "100%" }}>
                          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0 }}>
                            <Box sx={{ display: { xs: "none", sm: "block" }, width: 72, height: 44, borderRadius: 1.5, flexShrink: 0, background: imageBackground(t.desktopBanner, placeholder), border: "1px solid", borderColor: "divider" }} />
                            <Box sx={{ minWidth: 0 }}>
                              <Typography noWrap sx={{ fontWeight: 600, fontSize: 14 }}>{t.name}</Typography>
                              <Typography noWrap sx={{ fontSize: 12.5, color: "text.secondary" }}>
                                /{t.slug} · {t.description}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell sx={{ display: { xs: "none", lg: "table-cell" } }}>
                          <DesignChip template={t} />
                        </TableCell>
                        <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>
                          <TierChip premium={t.isPremium} />
                        </TableCell>
                        <TableCell>
                          <StatusChip status={t.status} />
                        </TableCell>
                        <TableCell sx={{ display: { xs: "none", sm: "table-cell" }, whiteSpace: "nowrap", fontSize: 13, color: "text.secondary" }}>{timeAgo(t.updatedAt)}</TableCell>
                        <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                          <RowActions
                            template={t}
                            onEdit={() => navigate(`/templates/${t.id}/edit`)}
                            onActivate={() => activate(t)}
                            onRetire={() => retire(t)}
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
