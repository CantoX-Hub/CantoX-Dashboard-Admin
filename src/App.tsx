import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import DashboardLayout from "./components/layout/DashboardLayout";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import AuthCallback from "./pages/AuthCallback";
import LoginPage from "./pages/LoginPage";
import Overview from "./pages/Overview";
import SettingsPage from "./pages/SettingsPage";
import TemplateFormPage from "./pages/TemplateFormPage";
import TemplatesPage from "./pages/TemplatesPage";
import { useAppDispatch } from "./redux/hooks";
import { checkSession } from "./redux/slices/Auth";

export default function App() {
  const dispatch = useAppDispatch();

  // Confirm the session cookies once on load. /auth/callback runs its own check.
  useEffect(() => {
    if (!window.location.pathname.startsWith("/auth/callback")) dispatch(checkSession());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/auth/callback" element={<AuthCallback />} />

        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<Overview />} />
          <Route path="templates" element={<TemplatesPage />} />
          <Route path="templates/new" element={<TemplateFormPage />} />
          <Route path="templates/:id/edit" element={<TemplateFormPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
