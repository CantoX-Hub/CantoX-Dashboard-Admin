import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import { Plus } from "lucide-react";
import StatCard from "../components/dashboard/StatCard";
import { planner, stats } from "../data/mock";


export default function Overview() {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: { xs: "flex-start", md: "center" },
          justifyContent: "space-between",
          gap: 2,
          flexDirection: { xs: "column", md: "row" },
        }}
      >
        <Box>
          <Typography variant="h3" sx={{ fontSize: { xs: 26, sm: 30 } }}>
            Hi {planner.name.split(" ")[0]}, welcome back
          </Typography>
          <Typography sx={{ color: "text.secondary", mt: 0.5 }}>
            Organize and bring every celebration to life.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Plus size={18} />}>
          New wedding
        </Button>
      </Box>

      {/* Filters */}
      <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
        <TextField
          select
          size="small"
          defaultValue="all"
          label="Category"
          sx={{ minWidth: 170, bgcolor: "#fff", borderRadius: 2 }}
        >
          <MenuItem value="all">All categories</MenuItem>
          <MenuItem value="traditional">Traditional</MenuItem>
          <MenuItem value="modern">Modern</MenuItem>
          <MenuItem value="luxury">Luxury</MenuItem>
        </TextField>
        <TextField
          select
          size="small"
          defaultValue="all"
          label="Status"
          sx={{ minWidth: 170, bgcolor: "#fff", borderRadius: 2 }}
        >
          <MenuItem value="all">All statuses</MenuItem>
          <MenuItem value="ongoing">Ongoing</MenuItem>
          <MenuItem value="upcoming">Upcoming</MenuItem>
          <MenuItem value="planning">Planning</MenuItem>
        </TextField>
      </Box>

      {/* Stat cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
          gap: 2,
        }}
      >
        {stats.map((metric, i) => (
          <StatCard key={metric.key} metric={metric} index={i} />
        ))}
      </Box>


      {/* subtle footer spacing marker */}
     <Box
        sx={{
          height: 4,
          borderTop: "1px dashed",
          borderColor: "divider",
          opacity: 0,
        }}
      />
    </Box>
  );
}
