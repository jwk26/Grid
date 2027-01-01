"use client";

// The rail as it is drawn, in the states that a guest of the seed cannot have: an account, and its backup's marks.
// The rails with 0 to 12 Favorites stand below them. Its size follows the window, as the app's does; the State switch forces the connection. Each specimen names
// itself in `data-specimen` for the comparison map.

import { useSearchParams } from "next/navigation";
import { SidebarRail } from "@/components/layout/sidebar-rail";
import { PROJECT_COLORS } from "@/lib/constants/color-palette";
import type { Node } from "@/types";
import type { UseBackup } from "@/hooks/use-backup";
import type { DerivedBackup } from "@/lib/backup/backup-slot";
import { PARTS_CATALOG_MARKER } from "../catalog";
import { CatalogNav } from "../catalog-nav";

const nothing = () => undefined;

const backupWith = (dot: DerivedBackup["dot"]): UseBackup => ({
  derived: { line: dot === null ? "green" : dot === "failed" ? "red" : "yellow", dot, running: false, lastFileAt: 1_700_000_000_000, reason: null, nextChangeIn: null },
  slot: { known: true, value: null, arrivedAt: 0, pending: null },
  dialog: { read: "idle", inline: { kind: "none" }, busy: false },
  canBackUpNow: true,
  open: nothing,
  close: nothing,
  backUpNow: nothing,
  checkAgain: nothing,
  refreshList: nothing,
});

const RAILS = [
  { id: "guest", label: "guest", variant: "guest", dot: null, pathname: "/" },
  { id: "account", label: "account", variant: "account", dot: null, pathname: "/calendar/weekly" },
  { id: "backup-failed", label: "account, last backup failed", variant: "account", dot: "failed", pathname: "/trash" },
  { id: "backup-stale", label: "account, no backup check in 7 days", variant: "account", dot: "stale", pathname: "/grid/inbox" },
] as const;

const ICONS = ["Folder", "Lightbulb", "BookOpen", "PenTool", "Rocket", "Star", "Users", "Code", "Target", "Briefcase", "Cells", "Folder"];
const TITLES = ["캠핑", "이사", "사이트 개편", "읽을 책", "운동", "스페인어 단어 매일 스무 개씩 외우고 저녁에 다시 보기", "여행", "글쓰기", "사진", "요리", "정원", "가계부"];
const projects = (count: number): Node[] =>
  TITLES.slice(0, count).map((title, index) => ({
    id: `p${index}`, title, icon: ICONS[index], color: PROJECT_COLORS[index % PROJECT_COLORS.length], favoriteOrder: index,
    deadline: null, deadlineAllDay: false, mtime: 0, createdAt: 0, version: 1, parentId: null, level: 0, x: index, y: 0,
    deletedAt: null, archivedAt: null, systemRole: null, hiddenFromGrid: false, pastDeadlineDismissed: false,
  }));

/** Each number of Favorites; the page in view is the second one's, and lies in the third. */
const FAVORITE_RAILS = Array.from({ length: 13 }, (_, count) => ({
  id: `favorites-${count}`, label: `${count} favorites`, variant: "guest", dot: null, pathname: "/grid/p1", count,
}) as const);

type Specimen = (typeof RAILS)[number] | (typeof FAVORITE_RAILS)[number];

function Rail({ variant, dot, pathname, ...more }: Specimen) {
  return (
    <SidebarRail
      backup={backupWith(dot)}
      favorites={projects("count" in more ? more.count : 0)}
      globalUrgency={null}
      idsAbove={new Set(["p2"])}
      onNavigate={nothing}
      onSend={nothing}
      pageHrefs={{ inbox: "/grid/inbox", archive: "/grid/archive" }}
      pathname={pathname}
      scratchCount={0}
      sessionVariant={variant}
    />
  );
}

/** Every specimen, or by `?rail=<id>` one alone, as large as in the app, for the comparison tool. */
export function SidebarCatalog() {
  const alone = useSearchParams().get("rail");
  const only = [...RAILS, ...FAVORITE_RAILS].find(({ id }) => id === alone);
  if (only) {
    return (
      <div className="h-screen" data-parts-catalog={PARTS_CATALOG_MARKER} style={{ background: "var(--page-bg)" }}>
        <Rail {...only} />
      </div>
    );
  }
  return (
    <div className="h-screen overflow-auto" data-parts-catalog={PARTS_CATALOG_MARKER} style={{ background: "var(--page-bg)" }}>
      <main className="mx-auto max-w-[1100px] p-10 text-[hsl(var(--foreground))]">
        <CatalogNav />
        <h1 className="mb-6 text-[22px] leading-[28.6px] font-bold">Sidebar</h1>
        <div className="flex flex-wrap gap-16">
          {[...RAILS, ...FAVORITE_RAILS].map((specimen) => (
            <figure key={specimen.id} className="w-40 text-[12px]">
              {/* The transform holds the rail, which is fixed, in the specimen. */}
              <div className="h-[760px] [transform:translateZ(0)]" data-specimen={`sidebar-${specimen.id}`}>
                <Rail {...specimen} />
              </div>
              <figcaption className="mt-2">{specimen.label}</figcaption>
            </figure>
          ))}
        </div>
      </main>
    </div>
  );
}
