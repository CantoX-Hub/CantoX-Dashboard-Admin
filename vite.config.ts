import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  // With VITE_API_URL empty, /api/v1 is proxied here so the admin auth cookies stay first-party
  const backend = env.BACKEND_URL || "https://cantox-backend.onrender.com";

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    server: {
      // The backend redirects to {ADMIN_FRONTEND_URL}/auth/callback after Google sign-in (set ADMIN_FRONTEND_URL to http://localhost:5174 in dev)
      port: 5174,
      strictPort: true,
      proxy: {
        // cookieDomainRewrite scopes the admin auth cookies to this origin
        "/api/v1": { target: backend, changeOrigin: true, secure: true, cookieDomainRewrite: "" },
      },
    },
  };
});
