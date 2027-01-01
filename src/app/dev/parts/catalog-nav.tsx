"use client";

// The parts catalog's group links (Task 281), shared by its pages. A component, not a `layout.tsx`:
// a layout has no `.dev` extension, so it would be built into production.

import Link from "next/link";
import { usePathname } from "next/navigation";

const GROUPS = [
  { href: "/dev/parts", label: "Tokens" },
  { href: "/dev/parts/actions", label: "Actions" },
  { href: "/dev/parts/overlays", label: "Overlays" },
  { href: "/dev/parts/menus", label: "Menus" },
  { href: "/dev/parts/status", label: "Status" },
  { href: "/dev/parts/icons", label: "Icons" },
  { href: "/dev/parts/sidebar", label: "Sidebar" },
] as const;

export function CatalogNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Parts catalog" className="mb-6 flex gap-2">
      {GROUPS.map((group) => (
        <Link
          key={group.href}
          href={group.href}
          aria-current={pathname === group.href ? "page" : undefined}
          className="rounded-[5px] px-3 py-1 text-[13px] font-semibold aria-[current=page]:bg-[hsl(var(--selection-bg))] aria-[current=page]:shadow-[inset_0_0_0_1.2px_hsl(var(--selection-edge))]"
        >
          {group.label}
        </Link>
      ))}
    </nav>
  );
}
