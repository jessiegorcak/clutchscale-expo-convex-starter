import { DarkTheme, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { ConvexProvider } from "convex/react";

import AppTabs from "@/components/app-tabs";
import { Brand } from "@/constants/theme";
import { convex } from "@/lib/convex";

SplashScreen.preventAutoHideAsync().catch(() => undefined);

const clutchScaleTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Brand.lime,
    background: Brand.bg,
    card: Brand.surface,
    text: Brand.text,
    border: Brand.border,
  },
};

export default function RootLayout() {
  const content = (
    <ThemeProvider value={clutchScaleTheme}>
      <StatusBar style="light" />
      <AppTabs />
    </ThemeProvider>
  );
  return convex ? <ConvexProvider client={convex}>{content}</ConvexProvider> : content;
}
