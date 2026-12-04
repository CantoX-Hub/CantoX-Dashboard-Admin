import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Avatar, Box, IconButton, Menu, MenuItem, Tooltip, Typography } from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import MenuIcon from "@mui/icons-material/Menu";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import TabletMacOutlinedIcon from "@mui/icons-material/TabletMacOutlined";
import { routeInfo } from "@/data/nav";
import { useAppDispatch } from "@/redux/hooks";
import { logoutAdmin } from "@/redux/slices/Auth";
import { templatesApi } from "@/redux/templatesApi";

interface HeaderProps {
  onToggleMobile: () => void;
  onToggleCollapse: () => void;
}


export default function Header({ onToggleMobile, onToggleCollapse }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const pageLabel = routeInfo(location.pathname).label;

  const signOut = async () => {
    setAnchorEl(null);
    await dispatch(logoutAdmin());
    dispatch(templatesApi.util.resetApiState());
    navigate("/login", { replace: true });
  };

  return (
    <Box
      component="header"
      sx={{
        height: 60,
        backgroundColor: "var(--bg-primary)",
        borderBottom: "1px solid var(--border)",
        display: "flex",
        alignItems: "center",
        px: { xs: 2, md: 3 },
        gap: 2,
        position: "sticky",
        top: 0,
        zIndex: 90,
        flexShrink: 0,
      }}
    >
      <IconButton onClick={onToggleMobile} size="small" aria-label="Open menu" sx={{ display: { xs: "flex", md: "none" }, color: "var(--text-muted)" }}>
        <MenuIcon />
      </IconButton>
      <IconButton onClick={onToggleCollapse} size="small" aria-label="Collapse sidebar" sx={{ display: { xs: "none", md: "flex" }, color: "var(--text-muted)" }}>
        <MenuIcon />
      </IconButton>

      {/* Breadcrumb */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexShrink: 0 }}>
        <TabletMacOutlinedIcon sx={{ fontSize: 15, color: "var(--text-muted)" }} />
        <Typography sx={{ fontSize: 12, color: "var(--text-muted)", display: { xs: "none", sm: "block" } }}>Admin</Typography>
        <Typography sx={{ fontSize: 12, color: "var(--text-muted)", display: { xs: "none", sm: "block" } }}>/</Typography>
        <Typography sx={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>{pageLabel}</Typography>
      </Box>


      <Box sx={{ flex: 1 }} />

      <Tooltip title="Refresh data">
        <IconButton size="small" aria-label="Refresh data" sx={{ color: "var(--text-muted)" }} onClick={() => dispatch(templatesApi.util.invalidateTags(["Template"]))}>
          <RefreshOutlinedIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Tooltip>

      {/* Profile */}
      <Box
        component="button"
        type="button"
        onClick={(e) => setAnchorEl(e.currentTarget)}
        aria-label="Account menu"
        sx={{ display: "flex", alignItems: "center", gap: 1, cursor: "pointer", border: 0, bgcolor: "transparent", font: "inherit", p: 0.5, borderRadius: 2, "&:hover": { bgcolor: "rgba(0,0,0,0.04)" } }}
      >
        <Avatar sx={{ width: 32, height: 32, fontSize: 13, fontWeight: 600, bgcolor: "secondary.main", border: "2px solid var(--accent-gold)" }}>
          A
        </Avatar>
        <Box sx={{ display: { xs: "none", sm: "block" }, textAlign: "left" }}>
          <Typography sx={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)", lineHeight: 1.2 }}>Admin</Typography>
          <Typography sx={{ fontSize: 10, color: "var(--text-muted)", lineHeight: 1 }}>Signed in with Google</Typography>
        </Box>
        <KeyboardArrowDownIcon sx={{ fontSize: 14, color: "var(--text-muted)" }} />
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        slotProps={{ paper: { sx: { mt: 1, minWidth: 180, borderRadius: "12px", border: "1px solid var(--border)", boxShadow: "0 10px 30px rgba(0,0,0,0.08)" } } }}
      >
        <MenuItem
          onClick={() => {
            setAnchorEl(null);
            navigate("/settings");
          }}
          sx={{ fontSize: 13 }}
        >
          Account settings
        </MenuItem>
        <MenuItem onClick={signOut} sx={{ fontSize: 13, color: "error.main", fontWeight: 600 }}>
          Sign out
        </MenuItem>
      </Menu>
    </Box>
  );
}
