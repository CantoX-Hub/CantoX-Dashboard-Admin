import React from "react";
import ReactDOM from "react-dom/client";
import { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import { CssBaseline, ThemeProvider } from "@mui/material";
import App from "./App";
import { ReasonProvider } from "./components/common/ReasonDialog";
import { store } from "./redux/store";
import theme from "./theme/theme";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <ReasonProvider>
          <App />
        </ReasonProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: { fontFamily: "Inter, system-ui, sans-serif", fontSize: 14, borderRadius: 10, padding: "10px 14px" },
            success: { iconTheme: { primary: "#1A6B3A", secondary: "#fff" } },
            error: { duration: 6000 },
          }}
        />
      </ThemeProvider>
    </Provider>
  </React.StrictMode>,
);
