import { Platform } from "react-native";

/** ClutchScale brand palette (brand-tokens.css). The app uses the dark theme throughout. */
export const Brand = {
  bg: "#050708",
  surface: "#0B1012",
  surfaceRaised: "#111A1D",
  border: "#162024",
  lime: "#C8FF2E",
  teal: "#14F1C9",
  emerald: "#10B981",
  text: "#F4F7F6",
  textMuted: "#94A3A8",
  textSubtle: "#5E6F76",
  danger: "#FB7185",
  warning: "#FCD34D",
  ink: "#070B0D",
} as const;

export const Colors = {
  light: {
    text: Brand.text,
    background: Brand.bg,
    backgroundElement: Brand.surface,
    backgroundSelected: Brand.surfaceRaised,
    textSecondary: Brand.textMuted,
  },
  dark: {
    text: Brand.text,
    background: Brand.bg,
    backgroundElement: Brand.surface,
    backgroundSelected: Brand.surfaceRaised,
    textSecondary: Brand.textMuted,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: { sans: "system-ui", serif: "ui-serif", rounded: "ui-rounded", mono: "ui-monospace" },
  default: { sans: "normal", serif: "serif", rounded: "normal", mono: "monospace" },
  web: { sans: "var(--font-display)", serif: "var(--font-serif)", rounded: "var(--font-rounded)", mono: "var(--font-mono)" },
});

export const Spacing = { half: 2, one: 4, two: 8, three: 16, four: 24, five: 32, six: 64 } as const;
export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
