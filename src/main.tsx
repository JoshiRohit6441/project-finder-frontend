import { ThemeProvider } from "@mui/material/styles";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";
import { App } from "./App";
import { muiTheme } from "./theme/muiTheme";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider theme={muiTheme}>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#171b22",
            color: "#f7f4ee",
            borderRadius: "12px",
            fontSize: "14px",
            boxShadow: "0 12px 32px rgba(16, 18, 24, 0.18)",
          },
          success: {
            iconTheme: { primary: "#c0844d", secondary: "#171b22" },
          },
          error: {
            iconTheme: { primary: "#f87171", secondary: "#171b22" },
          },
        }}
      />
    </ThemeProvider>
  </StrictMode>
);
