import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  Divider,
  FormControlLabel,
  InputAdornment,
  Skeleton,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { ArrowLeft, Save } from "lucide-react";
import toast from "react-hot-toast";
import { ImageField, StatusChip, TierChip } from "@/components/common/fields";
import { useReason } from "@/components/common/ReasonDialog";
import { designForSlug, sameSchema, WEBSITE_DESIGNS } from "@/lib/designSchemas";
import { slugify, timeAgo } from "@/lib/format";
import {
  errorMessage,
  useActivateTemplateMutation,
  useCreateTemplateMutation,
  useGetTemplateQuery,
  useRetireTemplateMutation,
  useUpdateTemplateMutation,
} from "@/redux/templatesApi";
import type { CustomizationSchema, Template, TemplateFields, UpdateTemplateBody } from "@/types";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DESCRIPTION_MAX = 300;

type FormState = TemplateFields;

const EMPTY: FormState = {
  name: "",
  slug: "",
  description: "",
  desktopBanner: "",
  mobileBanner: "",
  isPremium: false,
  sortOrder: 0,
};

function fromTemplate(t: Template): FormState {
  return {
    name: t.name,
    slug: t.slug,
    description: t.description,
    desktopBanner: t.desktopBanner,
    mobileBanner: t.mobileBanner,
    isPremium: t.isPremium,
    sortOrder: t.sortOrder ?? 0,
  };
}

function clean(f: FormState): FormState {
  return { ...f, name: f.name.trim(), slug: f.slug.trim(), description: f.description.trim(), desktopBanner: f.desktopBanner.trim(), mobileBanner: f.mobileBanner.trim() };
}

type Errors = Partial<Record<keyof FormState | "reason", string>>;

const validOrder = (n: number) => Number.isInteger(n) && n >= 0;

function validate(f: FormState, reason: string): Errors {
  const e: Errors = {};
  if (!f.name) e.name = "Enter a name.";
  if (!f.slug) e.slug = "Enter a URL slug.";
  else if (!SLUG.test(f.slug)) e.slug = "Use lowercase letters, numbers and single dashes only.";
  if (!f.description) e.description = "Add a short description.";
  else if (f.description.length > DESCRIPTION_MAX) e.description = `Keep it under ${DESCRIPTION_MAX} characters.`;
  if (!f.desktopBanner) e.desktopBanner = "Add a desktop banner.";
  if (!f.mobileBanner) e.mobileBanner = "Add a mobile banner.";
  if (!validOrder(f.sortOrder)) e.sortOrder = "Use a whole number, 0 or more.";
  if (!reason.trim()) e.reason = "Add a reason for the audit log.";
  return e;
}

/** Only the fields that changed, so PATCH doesn't overwrite anything else */
function changes(prev: FormState, next: FormState): Partial<FormState> {
  const out: Partial<FormState> = {};
  (Object.keys(next) as (keyof FormState)[]).forEach((k) => {
    if (next[k] !== prev[k]) (out as Record<string, unknown>)[k] = next[k];
  });
  return out;
}

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <Card sx={{ p: { xs: 2.5, sm: 3 } }}>
      <Typography sx={{ fontWeight: 600, fontSize: 16 }}>{title}</Typography>
      {subtitle && <Typography sx={{ fontSize: 13.5, color: "text.secondary", mt: 0.25 }}>{subtitle}</Typography>}
      <Box sx={{ mt: 2.5 }}>{children}</Box>
    </Card>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <Typography sx={{ color: "error.main", fontSize: 12, mt: 0.5 }}>{message}</Typography> : null;
}

export default function TemplateFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();

  const existing = useGetTemplateQuery(id ?? "", { skip: !isEdit });
  const [createTemplate, createState] = useCreateTemplateMutation();
  const [updateTemplate, updateState] = useUpdateTemplateMutation();
  const [activateTemplate, activateState] = useActivateTemplateMutation();
  const [retireTemplate, retireState] = useRetireTemplateMutation();
  const askReason = useReason();
  const saving = createState.isLoading || updateState.isLoading || activateState.isLoading || retireState.isLoading;
  // New templates are drafts; this adds them to the library straight after creating
  const [activateNow, setActivateNow] = useState(true);

  const [initial, setInitial] = useState<FormState>(EMPTY);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [reason, setReason] = useState("");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [submitted, setSubmitted] = useState(false);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  // The schema the backend has for this template
  const [savedSchema, setSavedSchema] = useState<CustomizationSchema | null>(null);

  // Load the template into the form once
  if (existing.data && loadedId !== existing.data.id) {
    const f = fromTemplate(existing.data);
    setLoadedId(existing.data.id);
    setInitial(f);
    setForm(f);
    setSavedSchema(existing.data.customizationSchema);
  }

  const cleaned = clean(form);
  const diff = useMemo(() => changes(clean(initial), clean(form)), [initial, form]);

  // The website design with this slug supplies the colours and fonts couples can change.
  // Sent on create, and on edit whenever the saved schema doesn't match the design.
  const design = designForSlug(cleaned.slug);
  const schemaUpdate = design && !sameSchema(savedSchema, design.schema) ? design.schema : null;
  const schemaPending = isEdit && !!schemaUpdate;
  // Couples' sites find their design through the slug, so it can't change once a saved template is linked
  const slugLocked = isEdit && !!designForSlug(initial.slug);
  const fieldsDirty = Object.keys(diff).length > 0;
  const dirty = fieldsDirty || schemaPending;
  const errors = submitted ? validate(cleaned, reason) : {};

  // Leave warnings only for the admin's own edits, not a pending schema update
  useEffect(() => {
    if (!fieldsDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [fieldsDirty]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (isEdit && !dirty) {
      toast("No changes to save.");
      return;
    }
    const found = validate(cleaned, reason);
    if (Object.keys(found).length) {
      toast.error("Check the highlighted fields.");
      return;
    }
    const why = reason.trim();

    try {
      if (isEdit && id) {
        const body: UpdateTemplateBody = { ...diff, ...(schemaUpdate ? { customizationSchema: schemaUpdate } : {}), reason: why };
        const saved = await updateTemplate({ id, body }).unwrap();
        const f = fromTemplate(saved);
        setInitial(f);
        setForm(f);
        setSavedSchema(saved.customizationSchema);
        setReason("");
        setSubmitted(false);
        toast.success(`${saved.name} updated`);
      } else {
        let created = await createTemplate({
          ...cleaned,
          ...(design ? { customizationSchema: design.schema } : {}),
          reason: why,
        }).unwrap();
        // POST creates a draft; activate it when the admin chose to add it to the library now
        if (activateNow && created.status === "draft") {
          created = await activateTemplate({ id: created.id, reason: why }).unwrap();
        }
        setInitial(fromTemplate(created));
        setForm(fromTemplate(created));
        toast.success(`${created.name} created`);
        navigate("/templates", { replace: true });
      }
    } catch (err) {
      toast.error(errorMessage(err, "Could not save the template."));
    }
  };

  const changeStatus = async (action: "activate" | "retire") => {
    const t = existing.data;
    if (!t || !id) return;
    const why = await askReason(
      action === "activate"
        ? { title: `Activate ${t.name}`, defaultReason: "Ready for couples", confirmLabel: "Activate" }
        : { title: `Retire ${t.name}? This can't be undone.`, defaultReason: "No longer offered to couples", confirmLabel: "Retire", danger: true }
    );
    if (!why) return;
    try {
      const saved = await (action === "activate" ? activateTemplate : retireTemplate)({ id, reason: why }).unwrap();
      toast.success(action === "activate" ? `${saved.name} is now in the couples' library` : `${saved.name} is retired`);
    } catch (err) {
      toast.error(errorMessage(err, `Could not ${action} the template.`));
    }
  };

  const leave = () => {
    if (fieldsDirty && !window.confirm("You have unsaved changes. Leave without saving?")) return;
    navigate("/templates");
  };

  if (isEdit && existing.isError) {
    return (
      <Alert severity="error" action={<Button component={RouterLink} to="/templates">Back</Button>}>
        {errorMessage(existing.error, "Could not load this template.")}
      </Alert>
    );
  }

  const loading = isEdit && !loadedId;

  return (
    <Box component="form" onSubmit={submit} noValidate>
      {/* Page header */}
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, mb: 3 }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0 }}>
          <Button onClick={leave} color="inherit" sx={{ minWidth: 0, p: 1 }} aria-label="Back to templates">
            <ArrowLeft size={18} />
          </Button>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h3" noWrap sx={{ fontSize: { xs: 24, sm: 28 } }}>
              {isEdit ? (loading ? "Loading…" : initial.name || "Edit template") : "New template"}
            </Typography>
            <Typography sx={{ color: "text.secondary", fontSize: 14 }}>
              {isEdit ? "Update the details couples see in the template library." : "Add a template to the library couples choose from."}
            </Typography>
          </Box>
        </Stack>
        {isEdit && !loading && (
          <Stack direction="row" spacing={1}>
            <TierChip premium={initial.isPremium} />
            {existing.data && <StatusChip status={existing.data.status} />}
          </Stack>
        )}
      </Stack>

      {loading ? (
        <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) 340px" } }}>
          <Skeleton variant="rounded" height={420} sx={{ borderRadius: 4 }} />
          <Skeleton variant="rounded" height={300} sx={{ borderRadius: 4 }} />
        </Box>
      ) : (
        <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) 340px" }, alignItems: "start" }}>
          {/* Main column */}
          <Stack spacing={2.5} sx={{ minWidth: 0 }}>
            <Section title="Details" subtitle="Shown on the template card in the library.">
              <Stack spacing={2.5}>
                <TextField
                  label="Template name"
                  placeholder="e.g. Classic Elegance"
                  fullWidth
                  required
                  value={form.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setForm((f) => ({ ...f, name, slug: slugTouched ? f.slug : slugify(name) }));
                  }}
                  error={!!errors.name}
                  helperText={errors.name}
                  autoFocus={!isEdit}
                />
                <TextField
                  label="URL slug"
                  fullWidth
                  required
                  disabled={slugLocked}
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set("slug", e.target.value.toLowerCase().replace(/\s+/g, "-"));
                  }}
                  error={!!errors.slug}
                  helperText={
                    errors.slug ??
                    (slugLocked
                      ? "Locked. Couples' sites on this template find their website design through this slug."
                      : "Unique. Picks the website design, e.g. burgundy-navy-blue.")
                  }
                  slotProps={{ input: { startAdornment: <InputAdornment position="start">/</InputAdornment> } }}
                />
                {cleaned.slug &&
                  (design ? (
                    <Alert severity={design.ready ? "success" : "warning"} sx={{ fontSize: 13 }}>
                      Uses the website's <b>{design.name}</b> design. Its colours and fonts are{" "}
                      {schemaPending || !isEdit ? "attached automatically when you save" : "attached"}.
                      {!design.ready && " This design isn't finished on the website yet: couples can open it but can't publish their site."}
                    </Alert>
                  ) : (
                    <Alert severity="warning" sx={{ fontSize: 13 }}>
                      No website design uses this slug yet, so couples won't see this template in the library. Designs:{" "}
                      {Object.keys(WEBSITE_DESIGNS).join(", ")}.
                    </Alert>
                  ))}
                <TextField
                  label="Description"
                  placeholder="A timeless, elegant wedding template."
                  fullWidth
                  required
                  multiline
                  minRows={3}
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  error={!!errors.description}
                  helperText={errors.description ?? `${form.description.trim().length}/${DESCRIPTION_MAX}`}
                />
              </Stack>
            </Section>

            <Section title="Banners" subtitle="Upload an image or paste a URL. JPG, PNG or WebP, up to 5MB.">
              <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { xs: "1fr", sm: "minmax(0, 2fr) minmax(0, 1fr)" } }}>
                <Box>
                  <ImageField label="Desktop banner" hint="Landscape, about 1920 × 1080" aspect="16 / 9" value={form.desktopBanner} onChange={(url) => set("desktopBanner", url)} />
                  <FieldError message={errors.desktopBanner} />
                </Box>
                <Box>
                  <ImageField label="Mobile banner" hint="Portrait, about 1080 × 1920" aspect="9 / 16" value={form.mobileBanner} onChange={(url) => set("mobileBanner", url)} />
                  <FieldError message={errors.mobileBanner} />
                </Box>
              </Box>
            </Section>
          </Stack>

          {/* Side column */}
          <Stack spacing={2.5} sx={{ position: { lg: "sticky" }, top: { lg: 84 } }}>
            <Section title="Availability">
              <Stack spacing={1.5}>
                <FormControlLabel
                  control={<Switch checked={form.isPremium} onChange={(e) => set("isPremium", e.target.checked)} />}
                  label={
                    <Box>
                      <Typography sx={{ fontSize: 14, fontWeight: 500 }}>Premium</Typography>
                      <Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>Anyone can draft on it; publishing needs Premium.</Typography>
                    </Box>
                  }
                  sx={{ alignItems: "flex-start", m: 0, gap: 1, "& .MuiSwitch-root": { mt: -0.5 } }}
                />
                <Divider />
                <TextField
                  label="Library order"
                  type="number"
                  size="small"
                  value={Number.isNaN(form.sortOrder) ? "" : form.sortOrder}
                  onChange={(e) => set("sortOrder", e.target.value === "" ? NaN : Number(e.target.value))}
                  error={!!errors.sortOrder}
                  helperText={errors.sortOrder ?? "Lower numbers appear first in the library."}
                  slotProps={{ htmlInput: { min: 0, step: 1 } }}
                />
                <Divider />
                {isEdit && existing.data ? (
                  <Box>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between" }}>
                      <Typography sx={{ fontSize: 14, fontWeight: 500 }}>Status</Typography>
                      <StatusChip status={existing.data.status} />
                    </Stack>
                    <Typography sx={{ fontSize: 12.5, color: "text.secondary", mt: 0.5 }}>
                      {existing.data.status === "draft"
                        ? "Only admins can see it. Activate it to add it to the library."
                        : existing.data.status === "active"
                          ? "In the couples' library."
                          : "Hidden for good. Sites already on it keep working."}{" "}
                      Version {existing.data.version}.
                    </Typography>
                    {existing.data.status !== "retired" && (
                      <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                        {existing.data.status === "draft" && (
                          <Button size="small" variant="outlined" disabled={saving} onClick={() => changeStatus("activate")}>
                            Activate
                          </Button>
                        )}
                        <Button size="small" color="error" disabled={saving} onClick={() => changeStatus("retire")}>
                          Retire
                        </Button>
                      </Stack>
                    )}
                  </Box>
                ) : (
                  <FormControlLabel
                    control={<Switch checked={activateNow} onChange={(e) => setActivateNow(e.target.checked)} />}
                    label={
                      <Box>
                        <Typography sx={{ fontSize: 14, fontWeight: 500 }}>Add to the library now</Typography>
                        <Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>
                          {activateNow ? "Activated as soon as it's created." : "Saved as a draft only admins can see."}
                        </Typography>
                      </Box>
                    }
                    sx={{ alignItems: "flex-start", m: 0, gap: 1, "& .MuiSwitch-root": { mt: -0.5 } }}
                  />
                )}
              </Stack>
            </Section>

            <Section title={isEdit ? "Save changes" : "Create template"} subtitle="Every change is recorded in the audit log.">
              <Stack spacing={2}>
                <TextField
                  label="Reason"
                  placeholder={isEdit ? "e.g. Updated the mobile banner" : "e.g. New template for the spring collection"}
                  fullWidth
                  required
                  multiline
                  minRows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  error={!!errors.reason}
                  helperText={errors.reason}
                />
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={saving}
                  startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <Save size={17} />}
                >
                  {saving ? "Saving…" : isEdit ? "Save changes" : "Create template"}
                </Button>
                <Button onClick={leave} color="inherit" fullWidth disabled={saving}>
                  Cancel
                </Button>
                {isEdit && existing.data && (
                  <Typography sx={{ fontSize: 12, color: "text.secondary", textAlign: "center" }}>
                    {fieldsDirty ? "You have unsaved changes · " : ""}Last updated {timeAgo(existing.data.updatedAt)}
                  </Typography>
                )}
              </Stack>
            </Section>
          </Stack>
        </Box>
      )}
    </Box>
  );
}
