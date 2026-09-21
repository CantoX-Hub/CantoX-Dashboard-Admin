import { BrowserRouter, Routes, Route } from "react-router-dom";
import Overview from "./pages/Overview";
import DashboardLayout from "./components/layout/DashboardLayout";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* <Route path="/login" element={<LoginPage />} /> */}

        <Route
          element={
            // <ProtectedRoute>
            <DashboardLayout />
            // </ProtectedRoute>
          }
        >
          <Route index element={<Overview />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
