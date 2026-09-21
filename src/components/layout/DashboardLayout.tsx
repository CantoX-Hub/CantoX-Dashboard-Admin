import  { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Box } from "@mui/material";
import Sidebar, { SIDEBAR_WIDTH, COLLAPSED_WIDTH } from "./Sidebar";
import Header from "./Header";

const PATH_TO_ID: Record<string, string> = {
  "/": "dashboard",
  "/settings": "setting",
};

export default function DashboardLayout() {
  const location = useLocation();
  
  // Derive the active nav item directly from the URL. No effects needed.
  const activeNav = PATH_TO_ID[location.pathname] || "dashboard";
  
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        backgroundColor: "var(--bg-primary)",
        transition: "background-color 0.25s ease",
      }}
    >
      <Sidebar 
        activeNav={activeNav}
        isCollapsed={isCollapsed} 
        isMobileOpen={isMobileOpen}
        onMobileClose={() => setIsMobileOpen(false)} 
      />

      <Box
        component="main"
        sx={{
          ml: { 
            xs: 0, 
            md: `${isCollapsed ? COLLAPSED_WIDTH : SIDEBAR_WIDTH}px` 
          },
          width: { 
            xs: "100%", 
            md: `calc(100% - ${isCollapsed ? COLLAPSED_WIDTH : SIDEBAR_WIDTH}px)` 
          },
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          minWidth: 0,
          backgroundColor: "var(--bg-primary)",
          transition: "margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1), width 0.3s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.25s ease",
        }}
      >
        <Header 
          onToggleMobile={() => setIsMobileOpen(true)}
          onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
        />
        
        <Box
          sx={{ flex: 1, p: { xs: 2, md: 5 }, overflow: "auto" }}
          component="main"
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}