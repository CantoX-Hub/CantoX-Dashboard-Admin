import { useState } from "react";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { Avatar, Box, Divider, IconButton, Menu, MenuItem, Tooltip, Typography } from "@mui/material";
import { ChevronDown, ChevronRight, LayoutGrid, LogOut, Menu as MenuIcon, RefreshCw, Settings } from "lucide-react";
import { routeInfo } from "@/data/nav";
import { initials } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { logoutAdmin } from "@/redux/slices/Auth";
import { templatesApi } from "@/redux/templatesApi";
import { tokens } from "@/theme/theme";

interface HeaderProps {
  onToggleMobile: () => void;
}

function AdminAvatar({ name, size }: { name: string; size: number }) {
  return (
    <Avatar sx={{ width: size, height: size, bgcolor: "#F3E8D2", color: "#7A5A17", fontSize: size * 0.4, fontWeight: 600 }}>
      {initials(name) || "A"}
    </Avatar>
  );
}

/** Same top bar as the website dashboard: breadcrumb on the left, actions and the account menu on the right */
export default function Header({ onToggleMobile }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const admin = useAppSelector((s) => s.auth.admin);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const page = routeInfo(location.pathname);
  const name = admin?.name || admin?.email || "Admin";

  const signOut = async () => {
    setAnchorEl(null);
    await dispatch(logoutAdmin());
    dispatch(templatesApi.util.resetApiState());
    navigate("/login", { replace: true });
  };

  const crumbLink = { display: "flex", alignItems: "center", gap: 0.75, px: 0.5, borderRadius: 1, textDecoration: "none", fontSize: 13 } as const;

  return (
    <Box
      component="header"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 1000,
        mx: 2,
        height: 64,
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        px: { xs: 2, sm: 3 },
        bgcolor: "#FFFFFF",
        borderBottom: `1px solid ${tokens.border.default}`,
      }}
    >
      <IconButton onClick={onToggleMobile} aria-label="Open menu" sx={{ display: { md: "none" }, ml: -1 }}>
        <MenuIcon size={20} />
      </IconButton>

      {/* Breadcrumb */}
      <Box component="nav" aria-label="Breadcrumb" sx={{ display: "flex", alignItems: "center", gap: 0.75, minWidth: 0 }}>
        <Box
          component={RouterLink}
          to="/"
          sx={{ ...crumbLink, color: page.id === "dashboard" ? tokens.text.primary : tokens.text.tertiary, fontWeight: page.id === "dashboard" ? 600 : 400, "&:hover": { color: tokens.text.primary } }}
        >
          <LayoutGrid size={14} />
          {/* On phones the current page gets the room */}
          <Box component="span" sx={{ display: page.id === "dashboard" ? "inline" : { xs: "none", sm: "inline" } }}>
            Dashboard
          </Box>
        </Box>
        {page.id !== "dashboard" && (
          <>
            <ChevronRight size={14} color="#C4C4CC" aria-hidden />
            <Box component="span" aria-current="page" sx={{ ...crumbLink, color: tokens.text.primary, fontWeight: 700, minWidth: 0 }}>
              <page.icon size={14} />
              <Box component="span" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {page.label}
              </Box>
            </Box>
          </>
        )}
      </Box>

      <Box sx={{ flex: 1 }} />

      <Tooltip title="Refresh data">
        <IconButton
          aria-label="Refresh data"
          onClick={() => dispatch(templatesApi.util.invalidateTags(["Template"]))}
          sx={{ display: { xs: "none", sm: "inline-flex" }, border: `1px solid ${tokens.border.default}`, width: 40, height: 40, color: tokens.text.primary }}
        >
          <RefreshCw size={17} />
        </IconButton>
      </Tooltip>

      {/* Account */}
      <Box
        component="button"
        type="button"
        onClick={(e) => setAnchorEl(e.currentTarget)}
        aria-label="Account menu"
        aria-haspopup="menu"
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          height: 40,
          pl: 0.5,
          pr: { xs: 1, sm: 1.5 },
          border: `1px solid ${tokens.border.default}`,
          borderRadius: 2,
          bgcolor: "transparent",
          font: "inherit",
          color: tokens.text.primary,
          cursor: "pointer",
          "&:hover": { bgcolor: tokens.bg.subtle },
          "&:focus-visible": { outline: `2px solid ${tokens.brand.accent}`, outlineOffset: 2 },
        }}
      >
        <AdminAvatar name={name} size={30} />
        <Box component="span" sx={{ display: { xs: "none", sm: "inline" }, fontSize: 14, fontWeight: 500, maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {admin?.name || "Admin"}
        </Box>
        <ChevronDown size={16} color={tokens.text.secondary} style={{ transition: "transform .15s", transform: anchorEl ? "rotate(180deg)" : "none" }} />
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        slotProps={{ paper: { sx: { mt: 1, minWidth: 220 } } }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", px: 2, pt: 1, pb: 1.5 }}>
          <AdminAvatar name={name} size={44} />
          <Typography sx={{ mt: 1, fontSize: 14, fontWeight: 600 }}>{admin?.name || "Admin"}</Typography>
          {admin?.email && (
            <Typography noWrap sx={{ fontSize: 12, color: "text.secondary", maxWidth: 200 }}>
              {admin.email}
            </Typography>
          )}
        </Box>
        <Divider />
        <MenuItem
          onClick={() => {
            setAnchorEl(null);
            navigate("/settings");
          }}
          sx={{ fontSize: 14, gap: 1.25, mt: 0.5 }}
        >
          <Settings size={16} /> Account settings
        </MenuItem>
        <MenuItem onClick={signOut} sx={{ fontSize: 14, gap: 1.25, color: "error.main" }}>
          <LogOut size={16} /> Sign out
        </MenuItem>
      </Menu>
    </Box>
  );
}
