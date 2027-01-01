import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { createPortal } from "react-dom";
import { afterEach, describe, expect, it } from "vitest";
import { RailProvider, useRailFocus, useRailTabIndex } from "./use-rail-focus";

afterEach(cleanup);

function Entry({ name, disabled = false }: { name: string; disabled?: boolean }) {
  const tabIndex = useRailTabIndex(name, disabled);
  return <button data-rail-stop={name} disabled={disabled} tabIndex={tabIndex} type="button">{name}</button>;
}

/** Draws alone, as the Favorites do: the rail is not drawn again when one of them goes. */
function Favorites() {
  const [names, setNames] = useState(["f1", "f2"]);
  return (
    <>
      {names.map((name) => <Entry key={name} name={name} />)}
      <span data-testid="drop" onClick={() => setNames((all) => all.slice(1))} />
    </>
  );
}

function Rail({ page = "/x", current = null, off = [], gone = [] }: { page?: string; current?: string | null; off?: string[]; gone?: string[] }) {
  const { rail, railProps } = useRailFocus<HTMLDivElement>(page, current, "home");
  return (
    <RailProvider value={rail}>
      <div {...railProps}>
        {["home", "add"].map((name) => gone.includes(name) ? null : <Entry disabled={off.includes(name)} key={name} name={name} />)}
        <button type="button">path</button>
        {createPortal(<><button type="button">window</button><button data-rail-stop="row" type="button">row</button></>, document.body)}
        <Favorites />
        {["trash", "account"].map((name) => gone.includes(name) ? null : <Entry key={name} name={name} />)}
      </div>
    </RailProvider>
  );
}

const at = (name: string) => screen.getByRole("button", { name });
const focus = (name: string) => act(() => at(name).focus());
const stops = () => [...document.querySelectorAll<HTMLButtonElement>("[data-rail-stop]:not([data-rail-stop=row])")].filter((entry) => entry.tabIndex === 0 && !entry.disabled).map((entry) => entry.dataset.railStop);
/** The first Favorite goes. */
const drop = () => fireEvent.click(screen.getByTestId("drop"));
const press = (key: string, init = {}) => fireEvent.keyDown(document.activeElement!, { key, ...init });

describe("the one stop of the rail", () => {
  it("is the page's own entry, or the first where the page has none", () => {
    render(<Rail current="trash" />);
    expect(stops()).toEqual(["trash"]);
    cleanup();
    render(<Rail />);
    expect(stops()).toEqual(["home"]);
  });

  it("is the entry that had the focus last, until the page is left", () => {
    const { rerender } = render(<Rail current="trash" />);
    focus("f1");
    expect(stops()).toEqual(["f1"]);
    focus("window");
    expect(stops()).toEqual(["f1"]);
    rerender(<Rail current="home" page="/y" />);
    expect(stops()).toEqual(["home"]);
    // Coming back is another visit.
    rerender(<Rail current="trash" />);
    expect(stops()).toEqual(["trash"]);
  });

  it("goes along with a focus that stays on the rail while the page changes", () => {
    const { rerender } = render(<Rail />);
    focus("add");
    rerender(<Rail current="trash" page="/y" />);
    expect(stops()).toEqual(["add"]);
    focus("window");
    expect(stops()).toEqual(["add"]);
  });

  it("walks by the arrows and stops at the ends", () => {
    render(<Rail />);
    focus("home");
    const walked = ["ArrowDown", "ArrowDown", "ArrowDown", "ArrowDown", "ArrowDown", "ArrowDown", "ArrowUp"].map((key) => {
      expect(press(key)).toBe(false);
      return document.activeElement?.textContent;
    });
    expect(walked).toEqual(["add", "f1", "f2", "trash", "account", "account", "trash"]);
    focus("home");
    expect(press("ArrowUp")).toBe(false);
    expect(at("home")).toHaveFocus();
  });

  it.each(["ctrlKey", "metaKey", "altKey", "shiftKey"])("leaves an arrow with %s alone", (modifier) => {
    render(<Rail />);
    focus("home");
    expect(press("ArrowDown", { [modifier]: true })).toBe(true);
    expect(at("home")).toHaveFocus();
  });

  it.each(["path", "window", "row"])("takes no key and no focus of the %s", (name) => {
    render(<Rail />);
    focus(name);
    expect(press("ArrowDown")).toBe(true);
    expect(at(name)).toHaveFocus();
    expect(stops()).toEqual(["home"]);
  });
});

describe("an entry that goes", () => {
  it("passes the focus to the next in its place, else to the one above", () => {
    const { rerender } = render(<Rail />);
    focus("add");
    rerender(<Rail gone={["add"]} />);
    expect(at("f1")).toHaveFocus();
    focus("account");
    rerender(<Rail gone={["add", "account"]} />);
    expect(at("trash")).toHaveFocus();
    expect(stops()).toEqual(["trash"]);
  });

  it("does so when only a part of the rail is drawn again", () => {
    render(<Rail />);
    focus("f1");
    drop();
    expect(at("f2")).toHaveFocus();
    drop();
    expect(at("trash")).toHaveFocus();
  });

  it("passes the stop alone when the focus is elsewhere", () => {
    render(<Rail />);
    focus("f1");
    focus("window");
    drop();
    expect(at("window")).toHaveFocus();
    expect(stops()).toEqual(["f2"]);
  });

  it.each([true, false])("is one that is disabled too, with the focus on it: %s", (isFocused) => {
    const { rerender } = render(<Rail />);
    focus("add");
    if (!isFocused) focus("window");
    rerender(<Rail off={["add"]} />);
    expect(at(isFocused ? "f1" : "window")).toHaveFocus();
    expect(stops()).toEqual(["f1"]);
    focus("home");
    press("ArrowDown");
    expect(at("f1")).toHaveFocus();
  });

  it("does not take the focus back from what the page gave it to in the same moment", () => {
    const Screen = () => <button ref={(element) => element?.focus()} type="button">Go to Home</button>;
    const page = (isGone: boolean) => <>{isGone && <Screen />}<Rail gone={isGone ? ["add"] : []} /></>;
    const { rerender } = render(page(false));
    focus("add");
    rerender(page(true));
    expect(at("Go to Home")).toHaveFocus();
    expect(stops()).toEqual(["f1"]);
  });

  it("leaves the focus to the page when that changed with it", () => {
    const { rerender } = render(<Rail />);
    focus("add");
    rerender(<Rail current="trash" gone={["add"]} page="/y" />);
    expect(document.body).toHaveFocus();
    expect(stops()).toEqual(["trash"]);
  });
});

/** Three places that fill as the Favorites do: those that show, slots by their place, the drawer's button. */
function Places({ favorites, page = "/x" }: { favorites: string[]; page?: string }) {
  const { rail, railProps } = useRailFocus<HTMLDivElement>(page, null, "home");
  const slots = [0, 1, 2].slice(favorites.length).map((place) => `slot:${place}`);
  return (
    <RailProvider value={rail}>
      <div {...railProps}>
        <Entry name="home" />
        <div data-rail-places="">
          {[...favorites.slice(0, 3), ...slots, ...(favorites.length > 3 ? ["drawer"] : [])].map((name) => <Entry key={name} name={name} />)}
        </div>
        <Entry name="trash" />
      </div>
    </RailProvider>
  );
}

describe("stops that fill each other's places", () => {
  it.each([
    ["a slot in place of the last one shown", ["a", "b", "c"], "c", ["a", "b"], "slot:2"],
    ["the drawer's first in place of the last one shown", ["a", "b", "c", "d"], "c", ["a", "b", "d"], "d"],
    ["the drawer's next one too", ["a", "b", "c", "d", "e"], "c", ["a", "b", "d", "e"], "d"],
    ["the next one", ["a", "b", "c"], "a", ["b", "c"], "b"],
    ["a Favorite in place of the slot it filled", ["a"], "slot:1", ["a", "b"], "b"],
    ["the last one shown when the drawer goes", ["a", "b", "c", "d"], "drawer", ["a", "b", "c"], "c"],
  ])("give the focus to %s", (_, before, focused, after, next) => {
    const { rerender } = render(<Places favorites={before} />);
    focus(focused);
    rerender(<Places favorites={after} />);
    expect(at(next)).toHaveFocus();
    expect(stops()).toEqual([next]);
  });

  it("count by a new order", () => {
    const { rerender } = render(<Places favorites={["a", "b", "c"]} />);
    focus("a");
    rerender(<Places favorites={["b", "c", "a"]} />);
    rerender(<Places favorites={["b", "c"]} />);
    expect(at("slot:2")).toHaveFocus();
  });

  it("leave the focus to the page when that changed with it", () => {
    const { rerender } = render(<Places favorites={["a"]} />);
    focus("a");
    rerender(<Places favorites={[]} page="/y" />);
    expect(document.body).toHaveFocus();
  });
});

describe("a window in the background", () => {
  it("passes the focus on, one after the other", () => {
    const { rerender } = render(<Places favorites={["a", "b", "c"]} />);
    focus("a");
    // The window's own blur: the entry stays the active element.
    fireEvent.blur(at("a"));
    // No focus is told in the background.
    const mute = (event: Event) => event.stopImmediatePropagation();
    for (const type of ["focusin", "focus"]) window.addEventListener(type, mute, true);
    rerender(<Places favorites={["b", "c"]} />);
    expect(at("b")).toHaveFocus();
    rerender(<Places favorites={["c"]} />);
    expect(at("c")).toHaveFocus();
    for (const type of ["focusin", "focus"]) window.removeEventListener(type, mute, true);
  });
});
