import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Box, CircularProgress } from "@mui/material";
import { useAppSelector } from "@/redux/hooks";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const status = useAppSelector((s) => s.auth.status);
  const location = useLocation();

  if (status === "checking") {
    return (
      <Box sx={{ height: "100vh", display: "grid", placeItems: "center" }} aria-busy="true">
        <CircularProgress />
      </Box>
    );
  }
  if (status !== "authenticated") {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return <>{children}</>;
}
