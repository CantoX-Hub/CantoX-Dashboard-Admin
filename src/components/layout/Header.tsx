import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Box,
  Typography,
  IconButton,
  Avatar,
  Badge,
  Tooltip,
  Menu,
  MenuItem,
} from "@mui/material";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import TabletMacOutlinedIcon from "@mui/icons-material/TabletMacOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import MenuIcon from "@mui/icons-material/Menu";
import { ROUTE_LABELS } from "../../data/data";

interface HeaderProps {
  onToggleMobile: () => void;
  onToggleCollapse: () => void;
}

export default function Header({
  onToggleMobile,
  onToggleCollapse,
}: HeaderProps) {
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const pageLabel = ROUTE_LABELS[location.pathname] || "Dashboard";

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleActionClick = async (action: string) => {
    handleMenuClose();

    if (action === "Sign out") {
      // await dispatch(logoutAdmin());
    }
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
        transition: "background-color 0.25s ease, border-color 0.25s ease",
      }}
    >
      {/* Sidebar Toggle Buttons */}
      <Box sx={{ display: "flex", alignItems: "center" }}>
        {/* Mobile Toggle */}
        <IconButton
          onClick={onToggleMobile}
          size="small"
          sx={{
            display: { xs: "flex", md: "none" },
            color: "var(--text-muted)",
            mr: 1,
          }}
        >
          <MenuIcon />
        </IconButton>

        {/* Desktop Collapse Toggle */}
        <IconButton
          onClick={onToggleCollapse}
          size="small"
          sx={{
            display: { xs: "none", md: "flex" },
            color: "var(--text-muted)",
            mr: 1,
          }}
        >
          <MenuIcon />
        </IconButton>
      </Box>

      {/* Breadcrumb */}
      <Box
        sx={{ display: "flex", alignItems: "center", gap: 0.75, flexShrink: 0 }}
      >
        <TabletMacOutlinedIcon
          sx={{ fontSize: 15, color: "var(--text-muted)" }}
        />
        <Typography
          sx={{
            fontSize: 12,
            color: "var(--text-muted)",
            display: { xs: "none", sm: "block" },
          }}
        >
          Dashboards
        </Typography>
        <Typography
          sx={{
            fontSize: 12,
            color: "var(--text-muted)",
            display: { xs: "none", sm: "block" },
          }}
        >
          /
        </Typography>
        <Typography
          sx={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}
        >
          {pageLabel}
        </Typography>
      </Box>

      <Box sx={{ flex: 1 }} />

      {/* Action icons */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.25 }}>
        <Tooltip title="Refresh">
          <IconButton size="small" sx={{ color: "var(--text-muted)" }}>
            <RefreshOutlinedIcon sx={{ fontSize: 17 }} />
          </IconButton>
        </Tooltip>

        <Tooltip title="Favourites">
          <IconButton
            size="small"
            sx={{
              color: "var(--text-muted)",
              display: { xs: "none", sm: "inline-flex" },
            }}
          >
            <StarBorderIcon sx={{ fontSize: 17 }} />
          </IconButton>
        </Tooltip>

        <Tooltip title="Notifications">
          <IconButton size="small" sx={{ color: "var(--text-muted)", mx: 0.5 }}>
            <Badge
              badgeContent={3}
              sx={{
                "& .MuiBadge-badge": {
                  backgroundColor: "var(--accent-gold)",
                  color: "#000",
                  fontSize: 9,
                  minWidth: 14,
                  height: 14,
                },
              }}
            >
              <NotificationsNoneIcon sx={{ fontSize: 17 }} />
            </Badge>
          </IconButton>
        </Tooltip>
      </Box>

      {/* Profile */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          cursor: "pointer",
          userSelect: "none",
          ml: 1,
          "&:hover": { opacity: 0.82 },
          transition: "opacity 0.15s",
        }}
        onClick={(e) => setAnchorEl(e.currentTarget)}
      >
        <Avatar
          src="https://i.pravatar.cc/150?img=2"
          sx={{ width: 32, height: 32, border: "2px solid var(--accent-gold)" }}
        />
        <Box sx={{ display: { xs: "none", sm: "block" } }}>
          <Typography
            sx={{
              fontSize: 12,
              fontWeight: 600,
              color: "var(--text-primary)",
              lineHeight: 1.2,
            }}
          >
            Dami Kablus
          </Typography>
          <Typography
            sx={{ fontSize: 10, color: "var(--text-muted)", lineHeight: 1 }}
          >
            Admin
          </Typography>
        </Box>
        <KeyboardArrowDownIcon
          sx={{ fontSize: 14, color: "var(--text-muted)" }}
        />
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              minWidth: 160,
              borderRadius: "12px",
              bgcolor: "var(--bg-card)",
              border: "1px solid var(--border)",
              boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
            },
          },
        }}
      >
        {["Profile", "Account Settings", "Sign out"].map((item) => (
          <MenuItem
            key={item}
            onClick={() => handleActionClick(item)}
            sx={{
              fontSize: 13,
              py: 1,
              color: item === "Sign out" ? "error.main" : "text.secondary",
              fontWeight: item === "Sign out" ? 600 : 400,
              "&:hover": {
                backgroundColor:
                  item === "Sign out"
                    ? "rgba(211, 47, 47, 0.04)"
                    : "rgba(0,0,0,0.02)",
              },
            }}
          >
            {item}
          </MenuItem>
        ))}
      </Menu>
    </Box>
  );
}
