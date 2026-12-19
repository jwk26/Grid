import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { isImeComposing, preventComposingEnter } from "./composition";

describe("isImeComposing", () => {
  it("is true while the event is composing", () => {
    expect(isImeComposing({ key: "Enter", isComposing: true })).toBe(true);
    expect(isImeComposing({ key: "Enter", nativeEvent: { isComposing: true } })).toBe(true);
  });

  it("is true for keyCode 229 (the keydown after compositionend in Safari)", () => {
    expect(isImeComposing({ key: "Enter", keyCode: 229 })).toBe(true);
    expect(isImeComposing({ key: "Enter", nativeEvent: { keyCode: 229 } })).toBe(true);
  });

  it("is true when the caller's own composition flag is set", () => {
    expect(isImeComposing({ key: "Enter" }, true)).toBe(true);
  });

  it("is false for a plain Enter", () => {
    expect(isImeComposing({ key: "Enter", keyCode: 13, isComposing: false })).toBe(false);
    expect(isImeComposing({ key: "Enter", nativeEvent: { isComposing: false, keyCode: 13 } }, false)).toBe(false);
  });
});

describe("preventComposingEnter", () => {
  afterEach(cleanup);

  function setup() {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    const view = render(
      <form onKeyDown={preventComposingEnter} onSubmit={onSubmit}>
        <input aria-label="title" />
        <textarea aria-label="notes" />
      </form>,
    );
    return { ...view, onSubmit };
  }

  function keydown(target: Element, init: KeyboardEventInit & { keyCode?: number }) {
    const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
    if (init.keyCode !== undefined) Object.defineProperty(event, "keyCode", { value: init.keyCode });
    target.dispatchEvent(event);
    return event;
  }

  it("cancels the implicit submit of a composing Enter in an input", () => {
    const { getByLabelText } = setup();
    expect(keydown(getByLabelText("title"), { key: "Enter", isComposing: true }).defaultPrevented).toBe(true);
    expect(keydown(getByLabelText("title"), { key: "Enter", keyCode: 229 }).defaultPrevented).toBe(true);
  });

  it("lets a plain Enter through", () => {
    const { getByLabelText } = setup();
    expect(keydown(getByLabelText("title"), { key: "Enter", keyCode: 13 }).defaultPrevented).toBe(false);
  });

  it("leaves other keys and a textarea's Enter alone", () => {
    const { getByLabelText } = setup();
    expect(keydown(getByLabelText("title"), { key: "a", isComposing: true }).defaultPrevented).toBe(false);
    expect(keydown(getByLabelText("notes"), { key: "Enter", keyCode: 229 }).defaultPrevented).toBe(false);
  });

  it("works through React's synthetic event", () => {
    const { getByLabelText } = setup();
    const input = getByLabelText("title");
    expect(fireEvent.keyDown(input, { key: "Enter", keyCode: 229 })).toBe(false);
    expect(fireEvent.keyDown(input, { key: "Enter", keyCode: 13 })).toBe(true);
  });
});
