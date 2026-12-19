"use client";

// The parts catalog, development only (see ./page.dev.tsx). From Task 279 it holds the token page: the
// Default token table rendered (swatches, type scale, radius, shadow and size samples), each value
// read back from the computed style so the page shows what the CSS really holds. From Task 280 it
// opens with the Copy section (./copy-section.tsx). Tasks 281–282 add the part pages.

import { useSyncExternalStore } from "react";
import type { CSSProperties, ReactNode } from "react";
import { CatalogNav } from "./catalog-nav";
import { CopySection } from "./copy-section";

/** A string only this module contains; the production-build check searches `.next/` for it. */
export const PARTS_CATALOG_MARKER = "GRIDDO_PARTS_CATALOG_DEV_ONLY";

type Swatch = { name: string; role: string; channels?: boolean };

const SURFACES: Swatch[] = [
  { name: "--page-bg", role: "Page", channels: false },
  { name: "--sidebar-bg", role: "Sidebar" },
  { name: "--pane-bg", role: "Pane" },
  { name: "--well-bg", role: "Well" },
  { name: "--card", role: "Card" },
  { name: "--background", role: "Dialog surface" },
  { name: "--popover", role: "Menu, popover" },
  { name: "--accent", role: "Hover" },
  { name: "--muted", role: "Muted fill" },
  { name: "--tooltip-bg", role: "Tooltip" },
  { name: "--grid-bg-l0", role: "Grid L0" },
  { name: "--grid-bg-l1", role: "Grid L1" },
  { name: "--grid-bg-l2", role: "Grid L2" },
  { name: "--grid-bg-l3", role: "Grid L3" },
];

const INKS: Swatch[] = [
  { name: "--foreground", role: "Text, ink" },
  { name: "--body-fg", role: "Body text" },
  { name: "--muted-foreground", role: "Secondary text" },
  { name: "--placeholder-fg", role: "Placeholder" },
  { name: "--reason-fg", role: "Reason" },
  { name: "--link-fg", role: "Link" },
  { name: "--day-outside-fg", role: "Outside-month day" },
];

const MARKS: Swatch[] = [
  { name: "--primary", role: "Default action fill" },
  { name: "--selection-bg", role: "Selected, current" },
  { name: "--search-mark-bg", role: "Search match" },
  { name: "--success-fill", role: "Done check" },
  { name: "--destructive", role: "Danger" },
  { name: "--ring", role: "Focus ring" },
  { name: "--border", role: "Line" },
  { name: "--border-strong", role: "Strong edge" },
  { name: "--status-success-on-ink", role: "Toast icon, success" },
  { name: "--status-warning-on-ink", role: "Toast icon, warning" },
  { name: "--status-error-on-ink", role: "Toast icon, error" },
];

const TYPE_ROLES: { prefix: string; role: string }[] = [
  { prefix: "sheet-title", role: "Sheet title" },
  { prefix: "dialog-title", role: "Dialog title" },
  { prefix: "account-title", role: "Account title" },
  { prefix: "confirm-title", role: "Confirm title" },
  { prefix: "title-field-text", role: "Title field" },
  { prefix: "body", role: "Body" },
  { prefix: "button-label", role: "Button" },
  { prefix: "button-label-small", role: "Small button" },
  { prefix: "menu-item", role: "Menu item" },
  { prefix: "field-text", role: "Field" },
  { prefix: "toast-text", role: "Toast" },
  { prefix: "tooltip-text", role: "Tooltip" },
  { prefix: "day-text", role: "Calendar day" },
  { prefix: "reason-text", role: "Reason" },
  { prefix: "caption", role: "Caption" },
  { prefix: "weekday-head", role: "Weekday head" },
];

const RADII = [
  "--field-radius",
  "--button-radius",
  "--menu-row-radius",
  "--tooltip-radius",
  "--menu-radius",
  "--toast-radius",
  "--dialog-radius",
  "--pill-radius",
];

const SHADOWS = ["--dialog-shadow", "--confirm-shadow", "--menu-shadow", "--toast-shadow"];

const SIZES = [
  "--button-height",
  "--button-height-small",
  "--field-height",
  "--title-field-height",
  "--menu-row-height",
  "--day-size",
  "--loader-size",
];

function readVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function channelsToHex(value: string) {
  const match = value.match(/^([\d.]+)\s+([\d.]+)%\s+([\d.]+)%$/);
  if (!match) return value;
  const [h, s, l] = [Number(match[1]), Number(match[2]) / 100, Number(match[3]) / 100];
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return `#${[f(0), f(8), f(4)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function paint(name: string, channels = true) {
  return channels ? `hsl(var(${name}))` : `var(${name})`;
}

const noSubscription = () => () => {};

/** A custom property's computed value; static for a page load, empty on the server. */
function useVar(name: string) {
  return useSyncExternalStore(noSubscription, () => readVar(name), () => "");
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="mb-3 text-[13px] font-bold tracking-[0.66px] uppercase" style={{ color: "hsl(var(--muted-foreground))" }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function SwatchTile({ swatch }: { swatch: Swatch }) {
  const value = useVar(swatch.name);
  const hex = swatch.channels === false ? value : channelsToHex(value);
  return (
    <div className="w-[150px]">
      <div
        className="mb-1 h-14 border"
        style={{ background: paint(swatch.name, swatch.channels !== false), borderColor: "hsl(var(--border))", borderRadius: 7 }}
      />
      <div className="text-[12px] font-semibold">{swatch.role}</div>
      <div className="font-mono text-[11px]" style={{ color: "hsl(var(--muted-foreground))" }}>
        {swatch.name}
      </div>
      <div className="font-mono text-[11px]">{hex}</div>
    </div>
  );
}

function TypeRow({ prefix, role }: { prefix: string; role: string }) {
  const size = useVar(`--${prefix}-size`);
  const leading = useVar(`--${prefix}-leading`);
  const weight = useVar(`--${prefix}-weight`);
  const tracking = useVar(`--${prefix}-tracking`);
  const textCase = useVar(`--${prefix}-case`);
  const spec = [size, leading, weight, tracking, textCase].filter(Boolean).join(" / ");
  const style: CSSProperties = {
    fontSize: `var(--${prefix}-size)`,
    lineHeight: `var(--${prefix}-leading)`,
    fontWeight: `var(--${prefix}-weight)` as CSSProperties["fontWeight"],
    letterSpacing: `var(--${prefix}-tracking, normal)`,
    textTransform: `var(--${prefix}-case, none)` as CSSProperties["textTransform"],
  };
  return (
    <div className="grid grid-cols-[160px_220px_1fr] items-baseline gap-4 border-b py-2" style={{ borderColor: "hsl(var(--border))" }}>
      <div className="text-[12px] font-semibold">{role}</div>
      <div className="font-mono text-[11px]" style={{ color: "hsl(var(--muted-foreground))" }}>
        --{prefix}-* · {spec}
      </div>
      <div style={style}>홈페이지 문구 쓰기 · Weekly review 2026</div>
    </div>
  );
}

function LengthRow({ name, render }: { name: string; render: (value: string) => ReactNode }) {
  const value = useVar(name);
  return (
    <div className="flex flex-col items-start gap-2">
      {render(`var(${name})`)}
      <div className="font-mono text-[11px]">
        {name} {value}
      </div>
    </div>
  );
}

export function PartsCatalog() {
  return (
    <div className="h-screen overflow-auto" data-parts-catalog={PARTS_CATALOG_MARKER} style={{ background: "var(--page-bg)" }}>
      <div className="mx-auto max-w-[1400px] px-10 py-8">
        <h1 className="mb-1 text-[26px] leading-[33.8px] font-extrabold tracking-[-0.26px]">Parts catalog · Tokens</h1>
        <p className="mb-8 text-[13.5px]" style={{ color: "hsl(var(--body-fg))" }}>
          Default theme, light. Every value is read from the computed style (DESIGN_TOKENS Visual Stage Contract, token
          table).
        </p>
        <CatalogNav />

        <CopySection />

        <Section title="Surfaces">
          <div className="flex flex-wrap gap-4">
            {SURFACES.map((swatch) => (
              <SwatchTile key={swatch.name} swatch={swatch} />
            ))}
          </div>
          <div className="mt-4 flex items-center gap-6">
            <div className="relative h-24 w-64 overflow-hidden border" style={{ borderColor: "hsl(var(--border))", borderRadius: 7 }}>
              <div className="p-3 text-[13px]">사이트 개편 · Grid behind a veil</div>
              <div
                className="absolute inset-0"
                style={{
                  background: "hsl(var(--veil-bg) / var(--veil-opacity))",
                  backdropFilter: "blur(var(--veil-blur))",
                }}
              />
            </div>
            <div className="font-mono text-[11px]">--veil-bg / --veil-opacity / --veil-blur</div>
          </div>
        </Section>

        <Section title="Text and marks">
          <div className="mb-4 flex flex-wrap gap-4">
            {INKS.map((swatch) => (
              <SwatchTile key={swatch.name} swatch={swatch} />
            ))}
          </div>
          <div className="flex flex-wrap gap-4">
            {MARKS.map((swatch) => (
              <SwatchTile key={swatch.name} swatch={swatch} />
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-6 text-[14px]">
            <span
              className="px-3 py-1"
              style={{
                background: "hsl(var(--selection-bg))",
                color: "hsl(var(--selection-fg))",
                boxShadow: "inset 0 0 0 var(--selection-edge-width) hsl(var(--selection-edge))",
                borderRadius: "var(--pill-radius)",
                fontWeight: 700,
              }}
            >
              할 일 · Selected
            </span>
            <span>
              사례 3개 <mark style={{ background: "hsl(var(--search-mark-bg))", color: "inherit", borderRadius: 2 }}>정리</mark>
            </span>
            <span style={{ color: "hsl(var(--link-fg))", fontWeight: "var(--link-weight)" as CSSProperties["fontWeight"], textDecoration: "underline" }}>
              변경 · Change
            </span>
            <span
              className="bg-white px-3 py-1.5"
              style={{
                borderRadius: "var(--button-radius)",
                border: "1px solid hsl(var(--border-strong))",
                boxShadow:
                  "0 0 0 var(--focus-ring-gap) var(--focus-ring-gap-color), 0 0 0 calc(var(--focus-ring-gap) + var(--focus-ring-width)) hsl(var(--ring))",
              }}
            >
              Focus ring
            </span>
            <span
              className="px-3 py-1.5"
              style={{ borderRadius: "var(--tooltip-radius)", background: "hsl(var(--tooltip-bg))", color: "hsl(var(--tooltip-fg))", padding: "var(--tooltip-padding)" }}
            >
              주간 · W
            </span>
            <span style={{ opacity: "var(--disabled-opacity)" }} className="rounded-[7px] bg-[hsl(var(--primary))] px-4 py-2 text-white">
              Disabled
            </span>
          </div>
        </Section>

        <Section title="Type (Latin in Hanken Grotesk, Korean in Pretendard)">
          {TYPE_ROLES.map((type) => (
            <TypeRow key={type.prefix} prefix={type.prefix} role={type.role} />
          ))}
          <div className="mt-4 border bg-white p-3" style={{ borderColor: "hsl(var(--border))", borderRadius: 7, fontFamily: "var(--theme-font)" }}>
            <div className="font-mono text-[11px]">--theme-font (Hanken Grotesk, then Pretendard Variable at 96 %)</div>
            <div className="text-[13.5px] font-medium">홈페이지 문구 쓰기 Homepage · 똠똡 뷁</div>
          </div>
        </Section>

        <Section title="Radii">
          <div className="flex flex-wrap items-end gap-6">
            {RADII.map((name) => (
              <LengthRow
                key={name}
                name={name}
                render={(value) => (
                  <div className="h-16 w-28 border bg-white" style={{ borderRadius: value, borderColor: "hsl(var(--border-strong))" }} />
                )}
              />
            ))}
          </div>
        </Section>

        <Section title="Shadows">
          <div className="flex flex-wrap gap-10 p-4">
            {SHADOWS.map((name) => (
              <LengthRow
                key={name}
                name={name}
                render={(value) => (
                  <div className="h-24 w-56 border bg-white" style={{ boxShadow: value, borderRadius: 10, borderColor: "hsl(var(--border-strong))" }} />
                )}
              />
            ))}
          </div>
        </Section>

        <Section title="Sizes">
          <div className="flex flex-wrap items-end gap-6">
            {SIZES.map((name) => (
              <LengthRow
                key={name}
                name={name}
                render={(value) => (
                  <div className="w-24 border bg-white" style={{ height: value, borderRadius: 7, borderColor: "hsl(var(--border))" }} />
                )}
              />
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}
