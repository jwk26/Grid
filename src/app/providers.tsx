"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect } from "react";
import type { ReactNode } from "react";
import { BitDetailPopup } from "@/components/bit-detail/bit-detail-popup";
import { CreateDialogs } from "@/components/grid/create-dialogs";
import { AppToaster } from "@/components/feedback/app-toaster";
import { AppFrame } from "@/components/layout/app-frame";
import { AppThemeProvider } from "@/components/layout/app-theme-provider";
import { ColorThemeProvider } from "@/components/layout/color-theme-provider";
import { LanguageProvider } from "@/components/layout/language-provider";
import { SearchOverlay } from "@/components/layout/search-overlay";
import { QuickCaptureOverlays } from "@/components/quick-capture/quick-capture-overlays";
import { getConnectionMonitor } from "@/lib/db/connection";
import { useTrashAutoCleanup } from "@/hooks/use-trash-auto-cleanup";

// Development state switch (feedback F30): never part of a production bundle.
const StateSwitchPanel =
  process.env.NODE_ENV === "development"
    ? dynamic(
        () =>
          import("@/components/dev/state-switch-panel").then(
            (module) => module.StateSwitchPanel,
          ),
        { ssr: false },
      )
    : null;

function TrashAutoCleanup() {
  useTrashAutoCleanup();
  return null;
}

function ConnectionMonitorRunner() {
  useEffect(() => {
    const monitor = getConnectionMonitor();
    monitor.start();
    return () => monitor.stop();
  }, []);
  return null;
}

export default function Providers({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AppThemeProvider>
      <ColorThemeProvider>
        <LanguageProvider>
          <AppFrame>
            <TrashAutoCleanup />
            <ConnectionMonitorRunner />
            {children}
            <Suspense>
              <QuickCaptureOverlays />
            </Suspense>
            <Suspense>
              <CreateDialogs />
            </Suspense>
            <Suspense>
              <BitDetailPopup />
            </Suspense>
            {/* After the task window, which it can be opened over. */}
            <Suspense>
              <SearchOverlay />
            </Suspense>
          </AppFrame>
          <AppToaster />
          {StateSwitchPanel ? <StateSwitchPanel /> : null}
        </LanguageProvider>
      </ColorThemeProvider>
    </AppThemeProvider>
  );
}
