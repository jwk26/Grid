"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { SidebarRail, type SidebarProps } from "@/components/layout/sidebar-rail";
import { useGlobalUrgency } from "@/hooks/use-global-urgency";
import { useInbox } from "@/hooks/use-inbox";
import {
  captureTriageRouteFocus,
  cancelWaitingTriageDeparture,
  requestActiveTriageDeparture,
  useTriageRouteFocusHandoff,
} from "@/hooks/use-triage-departure";
import { useSessionVariant } from "@/lib/auth/use-session-variant";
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
  const globalUrgency = useGlobalUrgency();
  const { systemNodes, scratchCount } = useInbox();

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
        globalUrgency={globalUrgency}
        onNavigate={navigate}
        pageHrefs={{ inbox: hrefOf("inbox"), archive: hrefOf("archive_view") }}
        pathname={pathname}
        scratchCount={scratchCount}
        sessionVariant={sessionVariant}
      />
    </>
  );
}
