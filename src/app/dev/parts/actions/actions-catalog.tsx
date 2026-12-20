"use client";

// The action parts (Task 281): every state the button, field and reason slots allow, Default light,
// in the screen language (the development switch shows Korean and English). A state is forced by
// its slot (`data-hot`, `data-focus`, `data-pressed`), as `src/app/parts.css` styles the slot and
// the pseudo-class alike. Each specimen names itself in `data-specimen` for the comparison map.

import type { ReactNode } from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { useScreenCopy } from "@/components/layout/redrawn-screen";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { FieldReason, Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { COMMON_COPY } from "@/lib/copy/common";
import { PARTS_CATALOG_MARKER } from "../catalog";
import { CatalogNav } from "../catalog-nav";

const VARIANTS = ["default", "normal", "danger"] as const satisfies readonly ButtonVariant[];

const STATES = [
  { id: "rest", label: "Rest", props: {} },
  { id: "hot", label: "Hot (hover)", props: { "data-hot": "" } },
  { id: "focus", label: "Focus", props: { "data-focus": "" } },
  { id: "pressed", label: "Pressed", props: { "data-pressed": "" } },
  { id: "disabled", label: "Disabled", props: { disabled: true } },
  { id: "busy", label: "Busy", props: { "aria-busy": true } },
] as const;

const FIELD_STATES = [
  { id: "empty", label: "Empty", props: {} },
  { id: "filled", label: "Filled", props: { defaultValue: "사이트 개편" } },
  { id: "focus", label: "Focus", props: { "data-focus": "" } },
  { id: "invalid", label: "Invalid", props: { "aria-invalid": true } },
  { id: "invalid-focus", label: "Invalid · focus", props: { "aria-invalid": true, "data-focus": "" } },
  { id: "disabled", label: "Disabled", props: { disabled: true } },
] as const;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="mb-4 text-[18px] leading-[23.4px] font-extrabold">{title}</h2>
      {children}
    </section>
  );
}

function Specimen({ id, caption, children }: { id: string; caption: string; children: ReactNode }) {
  return (
    <div data-specimen={id} className="flex flex-col items-start gap-2">
      {children}
      <div className="font-mono text-[11px]" style={{ color: "hsl(var(--muted-foreground))" }}>
        {caption}
      </div>
    </div>
  );
}

export function ActionsCatalog() {
  const copy = useScreenCopy(COMMON_COPY);
  const labels: Record<(typeof VARIANTS)[number], string> = {
    default: copy.addTask,
    normal: copy.cancel,
    danger: copy.moveToTrash,
  };

  return (
    <div className="h-screen overflow-auto" data-parts-catalog={PARTS_CATALOG_MARKER} style={{ background: "var(--page-bg)" }}>
      <div className="mx-auto max-w-[1400px] px-10 py-8">
        <h1 className="mb-1 text-[26px] leading-[33.8px] font-extrabold tracking-[-0.26px]">Parts catalog · Actions</h1>
        <p className="mb-4 text-[13.5px]" style={{ color: "hsl(var(--body-fg))" }}>
          Button, field and reason — Default theme, light. States are forced by their slots.
        </p>
        <CatalogNav />

        {(["default", "small"] as const).map((size) => (
          <Section key={size} title={size === "default" ? "Button" : "Button · small"}>
            <div className="grid grid-cols-[repeat(6,minmax(0,max-content))] gap-x-8 gap-y-5 rounded-[10px] bg-white p-6">
              {VARIANTS.map((variant) =>
                STATES.map((state) => (
                  <Specimen
                    key={`${variant}-${state.id}`}
                    id={`button-${variant}${size === "small" ? "-small" : ""}-${state.id}`}
                    caption={`${variant} · ${state.label}`}
                  >
                    <Button variant={variant} size={size === "small" ? "sm" : "default"} {...state.props}>
                      {labels[variant]}
                    </Button>
                  </Specimen>
                )),
              )}
            </div>
          </Section>
        ))}

        <Section title="Button · with an icon, icon only">
          <div className="flex flex-wrap gap-8 rounded-[10px] bg-white p-6">
            <Specimen id="button-default-icon" caption="default · icon">
              <Button>
                <Plus />
                {copy.addTask}
              </Button>
            </Specimen>
            <Specimen id="button-normal-icon" caption="normal · icon">
              <Button variant="normal">
                <RotateCcw />
                {copy.restore}
              </Button>
            </Specimen>
            <Specimen id="button-danger-icon" caption="danger · icon">
              <Button variant="danger">
                <Trash2 />
                {copy.moveToTrash}
              </Button>
            </Specimen>
            <Specimen id="button-normal-small-icon" caption="normal · small · icon">
              <Button variant="normal" size="sm">
                <RotateCcw />
                {copy.restore}
              </Button>
            </Specimen>
            <Specimen id="button-normal-icon-only" caption="normal · icon only">
              <Button variant="normal" size="icon" aria-label={copy.moveToTrash}>
                <Trash2 />
              </Button>
            </Specimen>
            <Specimen id="button-normal-small-icon-only" caption="normal · small · icon only">
              <Button variant="normal" size="icon-sm" aria-label={copy.moveToTrash}>
                <Trash2 />
              </Button>
            </Specimen>
          </div>
        </Section>

        <Section title="Button · inside an alert (danger fills)">
          <div data-surface="alert" className="flex gap-3 rounded-[10px] bg-white p-6">
            <Specimen id="alert-button-normal" caption="normal">
              <Button variant="normal">{copy.cancel}</Button>
            </Specimen>
            <Specimen id="alert-button-danger" caption="danger">
              <Button variant="danger">{copy.moveToTrash}</Button>
            </Specimen>
            <Specimen id="alert-button-danger-hot" caption="danger · hot">
              <Button variant="danger" data-hot="">
                {copy.moveToTrash}
              </Button>
            </Specimen>
            <Specimen id="alert-button-normal-focus" caption="normal · focus">
              <Button variant="normal" data-focus="">
                {copy.cancel}
              </Button>
            </Specimen>
          </div>
        </Section>

        <Section title="Field · no hover look (the board draws none)">
          <div className="grid grid-cols-[repeat(6,minmax(0,1fr))] gap-6 rounded-[10px] bg-white p-6">
            {FIELD_STATES.map((state) => (
              <Specimen key={state.id} id={`field-${state.id}`} caption={`field · ${state.label}`}>
                <Input aria-label={`${copy.searchProjects} ${state.label}`} placeholder={copy.searchProjects} {...state.props} />
              </Specimen>
            ))}
            {FIELD_STATES.map((state) => (
              <Specimen key={state.id} id={`textarea-${state.id}`} caption={`multi-line · ${state.label}`}>
                <Textarea aria-label={`${copy.addStep} ${state.label}`} placeholder={copy.addStep} {...state.props} />
              </Specimen>
            ))}
          </div>
        </Section>

        <Section title="Reason">
          <div className="flex flex-wrap gap-10 rounded-[10px] bg-white p-6">
            <Specimen id="reason-plain" caption="reason">
              <div className="flex w-64 flex-col gap-1.5">
                <Input aria-label={copy.addTask} defaultValue="새 할 일" />
                <FieldReason>{copy.alreadyDeepest}</FieldReason>
              </div>
            </Specimen>
            <Specimen id="reason-invalid" caption="reason · invalid">
              <div className="flex w-64 flex-col gap-1.5">
                <Input aria-label={`${copy.addTask} invalid`} aria-invalid />
                <FieldReason invalid>{copy.alreadyDeepest}</FieldReason>
              </div>
            </Specimen>
          </div>
        </Section>
      </div>
    </div>
  );
}
