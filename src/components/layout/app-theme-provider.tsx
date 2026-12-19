"use client";

import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

// Light only until the link is published (DESIGN_TOKENS "Theme set", SPEC Architecture
// Decision 10): neither a stored dark choice nor a system dark preference puts `.dark` on
// <html>, the stored choice is kept, and the dark switch is not rendered. The dark/light
// axis's one switch; the link publish turns it off. While it is on, next-themes' `theme` and
// `resolvedTheme` still report the stored choice (possibly "dark"), not what is on screen: a
// reader must check `forcedTheme` first.
export const LIGHT_ONLY = true;

export function AppThemeProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      forcedTheme={LIGHT_ONLY ? "light" : undefined}
    >
      {children}
    </ThemeProvider>
  );
}
