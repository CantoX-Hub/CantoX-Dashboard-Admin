import Card from "@mui/material/Card";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import { Star, Crown } from "lucide-react";
import type { TemplateItem } from "@/types";
import { brand } from "@/theme/theme";

interface TemplateCardProps {
  template: TemplateItem;
}

export default function TemplateCard({ template }: TemplateCardProps) {
  return (
    <Card sx={{ overflow: "hidden", display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Cover */}
      <Box
        sx={{
          position: "relative",
          height: 150,
          background: template.cover,
          display: "grid",
          placeItems: "center",
        }}
      >
        <Typography
          sx={{
            fontFamily: '"Fraunces", serif',
            fontStyle: "italic",
            color: template.premium ? brand.gold : "rgba(255,255,255,0.9)",
            fontSize: 22,
            textAlign: "center",
            px: 2,
          }}
        >
          {template.name}
        </Typography>
        {template.premium && (
          <Chip
            icon={<Crown size={13} />}
            label="Premium"
            size="small"
            sx={{
              position: "absolute",
              top: 10,
              right: 10,
              bgcolor: "rgba(0,0,0,0.55)",
              color: brand.gold,
              "& .MuiChip-icon": { color: brand.gold },
              fontSize: 11,
            }}
          />
        )}
      </Box>

      {/* Body */}
      <Box sx={{ p: 2, display: "flex", flexDirection: "column", gap: 1.25, flex: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Typography sx={{ fontWeight: 600, fontSize: 15 }}>{template.name}</Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Star size={14} fill={brand.amber} color={brand.amber} />
            <Typography sx={{ fontSize: 12.5, fontWeight: 600 }}>{template.rating}</Typography>
          </Box>
        </Box>
        <Chip label={template.tag} size="small" variant="outlined" sx={{ width: "fit-content" }} />
        <Box sx={{ mt: "auto", display: "flex", gap: 1 }}>
          <Button variant="outlined" size="small" fullWidth sx={{ borderColor: brand.border }}>
            Preview
          </Button>
          <Button variant="contained" size="small" fullWidth>
            Use template
          </Button>
        </Box>
      </Box>
    </Card>
  );
}
