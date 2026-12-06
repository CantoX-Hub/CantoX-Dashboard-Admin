import { createTheme } from "@mui/material/styles";

// ============================================================================
// Design tokens. The same values as the CantoX website dashboard
// (cantoX-website: app/component/dashboard/theme.ts and the dashboard shell),
// so the admin looks and feels like the product couples use.
// ============================================================================
export const primitives = {
  navy: { 950: "#060D18", 900: "#060D18", 800: "#11151D", 700: "#171A20", 50: "#EAF0F5" },
  gold: { 700: "#A87A22", 600: "#C99532", 500: "#C9933A", 100: "#F3E8D2", 50: "#FBF4E6" },
  neutral: {
    950: "#0F0F0F",
    800: "#252A33",
    700: "#4B5563",
    600: "#6B7280",
    400: "#9CA3AF",
    300: "#C4C4CC",
    200: "#E8E8EC",
    100: "#F1F5F9",
    50: "#F6F6F8",
  },
  status: {
    white: "#FFFFFF",
    successBg: "#E4F3E4",
    successText: "#1F7A33",
    errorBg: "#F8EAEB",
    errorText: "#B42318",
    warningBg: "#FBF4E6",
    warningText: "#7A4D0A",
    infoBg: "#EAF0F5",
    infoText: "#11151D",
  },
} as const;

export const tokens = {
  bg: {
    /** Canvas behind the white content panel */
    page: primitives.navy[50],
    surface: primitives.status.white,
    subtle: primitives.neutral[50],
    muted: primitives.neutral[100],
  },
  text: {
    primary: primitives.neutral[950],
    heading: primitives.navy[950],
    secondary: primitives.neutral[600],
    tertiary: primitives.neutral[400],
    inverse: primitives.status.white,
  },
  border: {
    default: primitives.neutral[200],
    strong: "#D5D9E0",
    focus: primitives.gold[600],
  },
  brand: {
    /** Sidebar and dark panels */
    primary: primitives.navy[950],
    /** Buttons, links and highlights */
    accent: primitives.gold[600],
    accentSoft: primitives.gold[50],
    accentHover: primitives.gold[700],
  },
} as const;

const HEADING = '"Cal Sans", "DM Sans", system-ui, sans-serif';
// Cal Sans has one weight; anything bolder would be faked by the browser
const heading = { fontFamily: HEADING, fontWeight: 400, color: tokens.text.heading, letterSpacing: "0.005em" } as const;
const menuPaper = { border: `1px solid ${tokens.border.default}`, boxShadow: "0 12px 32px rgba(6,13,24,0.10)" } as const;

const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: "light",
    primary: { main: tokens.brand.accent, dark: tokens.brand.accentHover, contrastText: "#FFFFFF" },
    secondary: { main: tokens.brand.primary, contrastText: "#FFFFFF" },
    success: { main: "#16A34A", dark: primitives.status.successText, light: primitives.status.successBg },
    warning: { main: "#D97706", dark: primitives.status.warningText, light: primitives.status.warningBg },
    error: { main: "#E5484D", dark: primitives.status.errorText, light: primitives.status.errorBg },
    background: { default: tokens.bg.page, paper: tokens.bg.surface },
    text: { primary: tokens.text.primary, secondary: tokens.text.secondary },
    divider: tokens.border.default,
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: '"DM Sans", system-ui, -apple-system, sans-serif',
    h1: heading,
    h2: heading,
    h3: { ...heading, fontSize: "1.75rem" },
    h4: { ...heading, fontSize: "1.375rem" },
    h5: { ...heading, fontSize: "1.125rem" },
    h6: { ...heading, fontSize: "1rem" },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { backgroundColor: tokens.bg.page, color: tokens.text.primary } },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { backgroundImage: "none" }, rounded: { borderRadius: 12 } },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { border: `1px solid ${tokens.border.default}`, borderRadius: 12, backgroundColor: tokens.bg.surface },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 4, paddingInline: 16, minHeight: 40, fontSize: 14 },
        sizeSmall: { minHeight: 32, paddingInline: 10, fontSize: 13 },
        sizeLarge: { minHeight: 44 },
        // The website's secondary button: light grey fill
        outlined: {
          borderColor: tokens.border.default,
          color: primitives.navy[800],
          "&:hover": { borderColor: tokens.border.strong, backgroundColor: primitives.neutral[50] },
        },
      },
      variants: [
        {
          props: { variant: "contained", color: "primary" },
          style: { "&:hover": { backgroundColor: tokens.brand.accentHover } },
        },
      ],
    },
    MuiIconButton: {
      styleOverrides: {
        root: { borderRadius: 8, "&:focus-visible": { outline: `2px solid ${tokens.brand.accent}`, outlineOffset: 2 } },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#FFFFFF",
          borderRadius: 4,
          "& .MuiOutlinedInput-notchedOutline": { borderColor: tokens.border.default },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: tokens.border.strong },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: tokens.brand.accent, borderWidth: 1 },
          "&.Mui-disabled": { backgroundColor: primitives.neutral[50] },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: { root: { "&.Mui-focused": { color: primitives.navy[800] } } },
    },
    MuiTabs: {
      styleOverrides: { indicator: { backgroundColor: tokens.text.heading, height: 2 } },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 500,
          minHeight: 44,
          color: tokens.text.tertiary,
          "&.Mui-selected": { color: tokens.text.heading, fontWeight: 600 },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: tokens.border.default },
        head: { backgroundColor: primitives.neutral[50], color: tokens.text.secondary, fontWeight: 600, fontSize: 12.5 },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 500 } } },
    MuiSwitch: {
      styleOverrides: {
        switchBase: { "&.Mui-checked + .MuiSwitch-track": { opacity: 1 } },
        track: { backgroundColor: primitives.neutral[300], opacity: 1 },
      },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 8, alignItems: "center" } },
    },
    MuiMenu: { styleOverrides: { paper: menuPaper } },
    MuiPopover: { styleOverrides: { paper: menuPaper } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 12 } } },
    MuiTooltip: {
      styleOverrides: { tooltip: { backgroundColor: tokens.brand.primary, fontSize: 12 } },
    },
    MuiSkeleton: { styleOverrides: { root: { backgroundColor: primitives.neutral[100] } } },
  },
});

export default theme;
