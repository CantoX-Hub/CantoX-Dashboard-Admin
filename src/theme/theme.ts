import { createTheme, alpha } from "@mui/material/styles";

// ============================================================================
// 1. PRIMITIVE COLOR TOKENS (Collection 1)
// ============================================================================
export const primitives = {
  navy: {
    950: "#0D0F1A",
    900: "#0D1426",
    800: "#121C38",
    700: "#1B274B",
    600: "#22335E",
    500: "#2D457D",
    400: "#3D6490",
    300: "#5A82AB",
    200: "#8AAABF",
    100: "#C4D3E0",
    50: "#EAF0F5",
  },
  amber: {
    950: "#5C3A08",
    900: "#7A4B0A",
    800: "#9A620E",
    700: "#B87A13",
    600: "#C98D2A",
    500: "#D4A25A",
    400: "#DFBA78",
    300: "#EBCDA0",
    200: "#F0DFCD",
    100: "#F5ECE0",
    50: "#FAF6EE",
  },
  neutral: {
    950: "#0A0B0E",
    900: "#1A1B20",
    800: "#2C2D35",
    700: "#3D3E4B",
    600: "#535463",
    500: "#686A7A",
    400: "#857E75",
    300: "#A8A2A8",
    200: "#CBC3BB",
    100: "#E2DDD8",
    50: "#F5F3EF",
    0: "#FCFCFA",
  },
  status: {
    white: "#FFFFFF",
    ivory: "#F8F7F3",
    successBg: "#E6F4EC",
    successText: "#1A6B3A",
    successBorder: "#A6D9BB",
    errorBg: "#F8EAEB",
    errorText: "#9E1F1F",
    errorBorder: "#F0A3AA",
    warningBg: "#FDF3E0",
    warningText: "#7A4D0A",
    warningBorder: "#F0CF80",
  },
} as const;

// ============================================================================
// 2. SEMANTIC TOKENS (Light Mode Default)
// ============================================================================
export const tokens = {
  bg: {
    page: "#F5F6F8",
    surface: primitives.status.white,
    surfaceRaised: primitives.status.white,
    surfaceOverlay: primitives.navy[800],
    subtle: primitives.neutral[50],
    muted: primitives.neutral[100],
  },
  text: {
    primary: primitives.neutral[950],
    secondary: primitives.neutral[600],
    tertiary: primitives.neutral[400],
    disabled: primitives.neutral[200],
    inverse: primitives.status.white,
    accent: primitives.amber[700],
    onDark: primitives.neutral[50],
  },
  border: {
    default: "#ECEDF1",
    strong: primitives.neutral[200],
    stronger: primitives.neutral[400],
    accent: primitives.amber[600],
    focus: primitives.amber[600],
  },
  brand: {
    primary: primitives.navy[900], // Deep navy sidebar & layout header
    accent: primitives.amber[600],  // Gold CTAs
    accentSoft: primitives.amber[100],
    accentHover: primitives.amber[800],
  },
  interactive: {
    default: primitives.navy[900],
    hover: primitives.navy[800],
    active: primitives.navy[950],
    disabled: primitives.neutral[200],
    focusRing: primitives.amber[600],
  },
} as const;

// ============================================================================
// 3. MUI THEME INITIALIZATION
// ============================================================================
const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: "light",
    primary: {
      main: tokens.brand.accent,
      dark: tokens.brand.accentHover,
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: tokens.brand.primary,
      contrastText: "#FFFFFF",
    },
    success: {
      main: primitives.status.successText,
      light: primitives.status.successBg,
    },
    warning: {
      main: primitives.status.warningText,
      light: primitives.status.warningBg,
    },
    error: {
      main: primitives.status.errorText,
      light: primitives.status.errorBg,
    },
    background: {
      default: tokens.bg.page,
      paper: tokens.bg.surface,
    },
    text: {
      primary: tokens.text.primary,
      secondary: tokens.text.secondary,
    },
    divider: tokens.border.default,
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
    h1: { fontFamily: '"Fraunces", serif', fontWeight: 600 },
    h2: { fontFamily: '"Fraunces", serif', fontWeight: 600 },
    h3: { fontFamily: '"Fraunces", serif', fontWeight: 600, fontSize: "1.6rem" },
    h4: { fontFamily: '"Fraunces", serif', fontWeight: 600, fontSize: "1.35rem" },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: tokens.bg.page,
          color: tokens.text.primary,
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: "none" },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          border: `1px solid ${tokens.border.default}`,
          borderRadius: 16,
          backgroundColor: tokens.bg.surface,
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 10,
          paddingInline: 18,
          paddingBlock: 8,
        },
      },
      // TYPE-SAFE FIX FOR containedPrimary / VARIANT STYLING
      variants: [
        {
          props: { variant: "contained", color: "primary" },
          style: {
            backgroundColor: tokens.brand.accent,
            color: "#FFFFFF",
            boxShadow: `0 6px 16px ${alpha(tokens.brand.accent, 0.28)}`,
            "&:hover": {
              backgroundColor: tokens.brand.accentHover,
              boxShadow: `0 8px 20px ${alpha(tokens.brand.accent, 0.34)}`,
            },
          },
        },
      ],
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 500,
        },
      },
    },
  },
});

export default theme;