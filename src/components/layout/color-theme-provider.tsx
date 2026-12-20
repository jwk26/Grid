"use client";

import { useEffect } from "react";
import { useAppliedColorTheme } from "@/stores/color-theme-store";

export function ColorThemeProvider({ children }: { children: React.ReactNode }) {
  const appliedColorTheme = useAppliedColorTheme();

  useEffect(() => {
    document.documentElement.dataset.colorTheme = appliedColorTheme;
  }, [appliedColorTheme]);

  return <>{children}</>;
}
