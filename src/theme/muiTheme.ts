import { createTheme } from "@mui/material/styles";

export const muiTheme = createTheme({
  palette: {
    primary: { main: "#171b22" },
    secondary: { main: "#c0844d" },
    background: { default: "#f7f4ee", paper: "#ffffff" },
    text: { primary: "#171b22", secondary: "#343b48" },
    divider: "#e2d6c2",
  },
  typography: {
    fontFamily: "Outfit, system-ui, sans-serif",
    fontSize: 13,
  },
  shape: { borderRadius: 12 },
});
