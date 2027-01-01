"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { SidebarRail, type SidebarProps } from "@/components/layout/sidebar-rail";
import { useFavorites } from "@/hooks/use-favorites";
import { useGlobalUrgency } from "@/hooks/use-global-urgency";
import { useInbox } from "@/hooks/use-inbox";
import { useSendProject } from "@/hooks/use-send-project";
import {
  captureTriageRouteFocus,
  cancelWaitingTriageDeparture,
  requestActiveTriageDeparture,
  useTriageRouteFocusHandoff,
} from "@/hooks/use-triage-departure";
import { useRailMarks } from "@/lib/forced-rail-marks";
import { useSessionVariant } from "@/lib/auth/use-session-variant";
import { idsAbove } from "@/lib/utils/favorites";
import type { Node } from "@/types";

function TriageRouteFocusOwner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  useTriageRouteFocusHandoff(search ? `${pathname}?${search}` : pathname);
  return null;
}

/** The rail beside a page: the account's data, and the one way out, which the Ideas page may ask about first. */
export function Sidebar(props: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const sessionVariant = useSessionVariant();
  const { systemNodes, scratchCount } = useInbox();
  const { favorites, nodes } = useFavorites();
  const sendProject = useSendProject();
  // Asked for the page as it is drawn, so no mark of the last one stays on it.
  const inView = pathname.match(/^\/grid\/([^/]+)$/)?.[1];
  const marks = useRailMarks(scratchCount, useGlobalUrgency());

  function hrefOf(role: NonNullable<Node["systemRole"]>): string | null {
    const node = systemNodes.find(({ systemRole }) => systemRole === role);
    return node ? `/grid/${node.id}` : null;
  }

  function navigate(href: string) {
    if (href === pathname) {
      cancelWaitingTriageDeparture();
      router.push(href);
      return;
    }
    requestActiveTriageDeparture({
      focus: captureTriageRouteFocus(href),
      id: href,
      kind: "route",
      perform: () => router.push(href),
    });
  }

  return (
    <>
      <Suspense fallback={null}>
        <TriageRouteFocusOwner />
      </Suspense>
      <SidebarRail
        {...props}
        favorites={favorites}
        idsAbove={new Set(inView === undefined || nodes === null ? [] : idsAbove(inView, nodes))}
        globalUrgency={marks.urgency}
        onNavigate={navigate}
        onSend={sendProject}
        pageHrefs={{ inbox: hrefOf("inbox"), archive: hrefOf("archive_view") }}
        pathname={pathname}
        scratchCount={marks.ideas}
        sessionVariant={sessionVariant}
      />
    </>
  );
}
