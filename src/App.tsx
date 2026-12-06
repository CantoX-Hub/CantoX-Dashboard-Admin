import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import DashboardLayout from "./components/layout/DashboardLayout";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import Overview from "./pages/Overview";
import SettingsPage from "./pages/SettingsPage";
import TemplateFormPage from "./pages/TemplateFormPage";
import TemplatesPage from "./pages/TemplatesPage";
import { useAppDispatch } from "./redux/hooks";
import { fetchCurrentAdmin } from "./redux/slices/Auth";

export default function App() {
  const dispatch = useAppDispatch();

  // Restore the session from the httpOnly cookies once on load
  useEffect(() => {
    dispatch(fetchCurrentAdmin());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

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
