import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Box } from "@mui/material";
import Sidebar, { SIDEBAR_WIDTH, COLLAPSED_WIDTH } from "./Sidebar";
import Header from "./Header";
import { routeInfo } from "@/data/nav";
import { tokens } from "@/theme/theme";

/** Same shell as the website dashboard: navy sidebar, white top bar and a white page panel on a light canvas */
export default function DashboardLayout() {
  const location = useLocation();
  const activeNav = routeInfo(location.pathname).id;

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const sidebar = isCollapsed ? COLLAPSED_WIDTH : SIDEBAR_WIDTH;

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: tokens.bg.page }}>
      <Sidebar
        activeNav={activeNav}
        isCollapsed={isCollapsed}
        isMobileOpen={isMobileOpen}
        onMobileClose={() => setIsMobileOpen(false)}
        onToggleCollapse={() => setIsCollapsed((c) => !c)}
      />

      <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh", pl: { md: `${sidebar}px` }, transition: "padding .2s" }}>
        <Header onToggleMobile={() => setIsMobileOpen(true)} />
        <Box component="main" id="main" sx={{ flex: 1, px: 2, py: 2.5, minWidth: 0 }}>
          <Box sx={{ bgcolor: "#FFFFFF", minHeight: "75vh", px: { xs: 2, sm: 3, lg: 4 }, py: { xs: 2.5, sm: 3 } }}>
            <Outlet />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
