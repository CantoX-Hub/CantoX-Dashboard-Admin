import { Link as RouterLink } from "react-router-dom";
import { Box, Drawer, IconButton, Tooltip, Typography } from "@mui/material";
import { PanelLeft, PanelRight, X } from "lucide-react";
import { navSections } from "@/data/nav";
import logoImg from "@/assets/canto-logo.svg";
import { tokens } from "@/theme/theme";

// Same sizes as the website dashboard's sidebar
export const SIDEBAR_WIDTH = 240;
export const COLLAPSED_WIDTH = 76;

interface SidebarProps {
  activeNav: string;
  isCollapsed: boolean;
  isMobileOpen: boolean;
  onMobileClose: () => void;
  onToggleCollapse: () => void;
}

function Logo() {
  return (
    <Box component={RouterLink} to="/" aria-label="CantoX admin home" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <Box component="img" src={logoImg} alt="Canto" sx={{ width: { xs: 80, md: 95 }, height: "auto" }} />
      <Box
        component="span"
        sx={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: tokens.brand.accent, mt: 0.25 }}
      >
        Admin
      </Box>
    </Box>
  );
}

function NavList({ activeNav, collapsed, onNavigate }: { activeNav: string; collapsed: boolean; onNavigate?: () => void }) {
  return (
    <Box component="nav" aria-label="Admin" sx={{ mt: 3, px: 1.5, display: "flex", flexDirection: "column", gap: 0.5 }}>
      {navSections.map((section, si) => (
        <Box key={si} sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
          {section.title &&
            (collapsed ? (
              <Box sx={{ mx: 1.5, my: 1.5, borderTop: "1px solid rgba(255,255,255,0.08)" }} />
            ) : (
              <Typography
                sx={{ px: 1.5, pt: 2.5, pb: 0.75, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)" }}
              >
                {section.title}
              </Typography>
            ))}
          {section.items.map(({ id, label, icon: Icon, path }) => {
            const active = activeNav === id;
            const link = (
              <Box
                key={id}
                component={RouterLink}
                to={path}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  height: 40,
                  px: collapsed ? 0 : 1.5,
                  justifyContent: collapsed ? "center" : "flex-start",
                  borderRadius: 2,
                  fontSize: 14,
                  textDecoration: "none",
                  transition: "background-color .15s, color .15s",
                  color: active ? "#FFFFFF" : "rgba(255,255,255,0.55)",
                  bgcolor: active ? "rgba(255,255,255,0.08)" : "transparent",
                  "&:hover": { bgcolor: active ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.9)" },
                  "&:focus-visible": { outline: `2px solid ${tokens.brand.accent}`, outlineOffset: 2 },
                }}
              >
                <Icon size={18} />
                {!collapsed && <span>{label}</span>}
              </Box>
            );
            return collapsed ? (
              <Tooltip key={id} title={label} placement="right">
                {link}
              </Tooltip>
            ) : (
              link
            );
          })}
        </Box>
      ))}
    </Box>
  );
}

export default function Sidebar({ activeNav, isCollapsed, isMobileOpen, onMobileClose, onToggleCollapse }: SidebarProps) {
  const width = isCollapsed ? COLLAPSED_WIDTH : SIDEBAR_WIDTH;

  return (
    <>
      {/* Desktop: fixed rail that collapses to icons */}
      <Box
        component="aside"
        sx={{
          position: "fixed",
          inset: "0 auto 0 0",
          zIndex: 1100,
          width,
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          bgcolor: tokens.brand.primary,
          transition: "width .2s",
          overflowX: "hidden",
        }}
      >
        <Box sx={{ height: 64, display: "flex", alignItems: "center", justifyContent: isCollapsed ? "center" : "space-between", px: isCollapsed ? 0 : 2.5 }}>
          {!isCollapsed && <Logo />}
          <Tooltip title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"} placement="right">
            <IconButton
              onClick={onToggleCollapse}
              size="small"
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              sx={{ color: "rgba(255,255,255,0.6)", "&:hover": { color: "#fff" } }}
            >
              {isCollapsed ? <PanelRight size={18} /> : <PanelLeft size={18} />}
            </IconButton>
          </Tooltip>
        </Box>
        <NavList activeNav={activeNav} collapsed={isCollapsed} />
      </Box>

      {/* Mobile: slide-in drawer */}
      <Drawer
        open={isMobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{ display: { md: "none" }, "& .MuiDrawer-paper": { width: 272, bgcolor: tokens.brand.primary, border: 0 } }}
      >
        <Box sx={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", px: 2.5 }}>
          <Logo />
          <IconButton onClick={onMobileClose} size="small" aria-label="Close menu" sx={{ color: "rgba(255,255,255,0.7)" }}>
            <X size={18} />
          </IconButton>
        </Box>
        <NavList activeNav={activeNav} collapsed={false} onNavigate={onMobileClose} />
      </Drawer>
    </>
  );
}
