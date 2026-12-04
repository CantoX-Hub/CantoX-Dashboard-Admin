import { useRef, useState, type ReactNode } from "react";
import { Box, Button, Chip, CircularProgress, Stack, TextField, Typography } from "@mui/material";
import { Crown, ImagePlus, Link2, X } from "lucide-react";
import toast from "react-hot-toast";
import { getErrorMessage } from "@/api/client";
import { uploadImage } from "@/api/upload";
import { imageBackground } from "@/lib/assets";

export function FieldLabel({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <Box sx={{ mb: 0.75 }}>
      <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{children}</Typography>
      {hint && <Typography sx={{ fontSize: 12, color: "text.secondary" }}>{hint}</Typography>}
    </Box>
  );
}

const checker = "repeating-conic-gradient(#eceef2 0% 25%, #f8f9fb 0% 50%) 50% / 16px 16px";

/** Upload an image (POST /upload) or paste an image URL */
export function ImageField({
  label,
  hint,
  value,
  onChange,
  aspect = "16 / 9",
  folder,
}: {
  label: string;
  hint?: string;
  value: string | null | undefined;
  onChange: (url: string) => void;
  aspect?: string;
  folder?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [showUrl, setShowUrl] = useState(false);

  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await uploadImage(file, folder));
    } catch (e) {
      toast.error(getErrorMessage(e, "Upload failed."));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <Box>
      <FieldLabel hint={hint}>{label}</FieldLabel>
      <Box
        onClick={() => !busy && input.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files[0]);
        }}
        role="button"
        tabIndex={0}
        aria-label={`Upload ${label}`}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
        sx={{
          position: "relative",
          aspectRatio: aspect,
          maxHeight: 180,
          width: "100%",
          borderRadius: 2,
          border: "1px dashed",
          borderColor: value ? "transparent" : "divider",
          background: imageBackground(value, checker),
          cursor: "pointer",
          display: "grid",
          placeItems: "center",
          overflow: "hidden",
          "&:hover .overlay": { opacity: 1 },
          "&:focus-visible": { outline: "2px solid", outlineColor: "primary.main" },
        }}
      >
        {busy ? (
          <CircularProgress size={26} />
        ) : (
          <Box
            className="overlay"
            sx={{
              opacity: value ? 0 : 1,
              transition: "opacity .15s",
              display: "flex",
              alignItems: "center",
              gap: 1,
              px: 1.5,
              py: 0.75,
              borderRadius: 1.5,
              bgcolor: value ? "rgba(13,20,38,.75)" : "transparent",
              color: value ? "#fff" : "text.secondary",
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            <ImagePlus size={16} /> {value ? "Replace image" : "Click or drop an image"}
          </Box>
        )}
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
      </Box>
      <Stack direction="row" spacing={0.5} sx={{ mt: 0.5 }}>
        <Button size="small" startIcon={<Link2 size={14} />} onClick={() => setShowUrl((s) => !s)} sx={{ fontSize: 12, px: 1 }}>
          {showUrl ? "Hide URL" : "Use URL"}
        </Button>
        {value && (
          <Button size="small" color="error" startIcon={<X size={14} />} onClick={() => onChange("")} sx={{ fontSize: 12, px: 1 }}>
            Remove
          </Button>
        )}
      </Stack>
      {showUrl && (
        <TextField
          size="small"
          fullWidth
          placeholder="https://res.cloudinary.com/…"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value.trim())}
          sx={{ mt: 0.5 }}
        />
      )}
    </Box>
  );
}

export function StatusChip({ active }: { active: boolean }) {
  return (
    <Chip
      size="small"
      label={active ? "Active" : "Inactive"}
      sx={{ bgcolor: active ? "#E6F4EC" : "#ECEDF1", color: active ? "#1A6B3A" : "#535463", fontWeight: 600, fontSize: 12 }}
    />
  );
}

export function TierChip({ premium }: { premium: boolean }) {
  return premium ? (
    <Chip size="small" icon={<Crown size={13} />} label="Premium" sx={{ bgcolor: "#FAF1DF", color: "#7A4D0A", fontWeight: 600, fontSize: 12, "& .MuiChip-icon": { color: "#C98D2A" } }} />
  ) : (
    <Chip size="small" variant="outlined" label="Free" sx={{ fontWeight: 600, fontSize: 12 }} />
  );
}
