import { describe, expect, it, vi } from "vitest";
import { part, type Adapter, type PartNode } from "./adapter";
import { button, byRole, harness, named, textOf } from "./harness";

const tree = (props: Record<string, unknown>, ...items: (PartNode | string)[]) =>
  part("Menu", props, part("MenuTrigger", {}, "Actions"), part("MenuContent", {}, ...items));

const item = (label: string, props: Record<string, unknown> = {}) =>
  part("MenuItem", { value: label.toLowerCase(), ...props }, label);

/** The behavior of Menu that every adapter MUST share. */
export function menuContract(name: string, adapter: Adapter): void {
  describe(`Menu in ${name}`, () => {
    const { agent, render, update, press, keys } = harness(adapter);
    const open = () => press(button("Actions"));
    const isOpen = () => button("Actions").getAttribute("aria-expanded") === "true";
    const highlighted = () =>
      [...document.querySelectorAll("[data-highlighted]")].map((el) => el.textContent!.trim());

    it("opens from its trigger and is named by it", async () => {
      await render(tree({}, item("Rename")));
      expect(button("Actions").getAttribute("aria-haspopup")).toBe("menu");
      expect(byRole("menuitem")).toEqual([]);

      await open();
      expect(isOpen()).toBe(true);
      expect(named("menu", "Actions")).toBeTruthy();
      expect(byRole("menuitem").map((el) => el.textContent)).toEqual(["Rename"]);
    });

    it("carries the kit's classes", async () => {
      await render(
        tree(
          {},
          part("MenuGroup", {}, part("MenuGroupLabel", {}, "Page"), item("Rename")),
          part("MenuSeparator"),
          item("Delete", { destructive: true, className: "mine" }),
        ),
      );
      await open();
      const has = (el: Element, name: string) => expect([...el.classList]).toContain(name);
      has(byRole("menu")[0], "tn-menu-content");
      has(byRole("separator")[0], "tn-menu-separator");
      has(named("menuitem", "Rename"), "tn-menu-item");
      expect(document.querySelector(".tn-menu-group-label")!.textContent).toBe("Page");
      expect(textOf(byRole("group")[0].getAttribute("aria-labelledby"))).toBe("Page");

      const danger = named("menuitem", "Delete");
      expect([...danger.classList].sort()).toEqual(["mine", "tn-menu-item"]);
      expect(danger.hasAttribute("data-destructive")).toBe(true);
    });

    it("runs a pressed item once, closes and returns focus", async () => {
      const onAction = vi.fn();
      await render(tree({ onAction }, item("Rename"), item("Copy")));
      await open();
      await press(named("menuitem", "Copy"));

      expect(onAction.mock.calls.map(([value]) => value)).toEqual(["copy"]);
      expect(isOpen()).toBe(false);
      expect(document.activeElement).toBe(button("Actions"));
    });

    it("moves with the arrow keys, wraps, and runs an item with Enter", async () => {
      const onAction = vi.fn();
      await render(tree({ onAction }, item("Rename"), item("Copy"), item("Move")));
      button("Actions").focus();
      await keys("ArrowDown");
      expect(highlighted()).toEqual(["Rename"]);
      await keys("ArrowUp");
      expect(highlighted()).toEqual(["Move"]);
      await keys("Enter");
      expect(onAction.mock.calls.map(([value]) => value)).toEqual(["move"]);
    });

    it("closes with Escape and returns focus", async () => {
      await render(tree({}, item("Rename")));
      await open();
      await keys("Escape");
      expect(isOpen()).toBe(false);
      expect(document.activeElement).toBe(button("Actions"));
    });

    it("does not run a disabled item", async () => {
      const onAction = vi.fn();
      await render(tree({ onAction }, item("Rename", { disabled: true })));
      await open();
      await press(named("menuitem", "Rename"));
      expect(onAction).not.toHaveBeenCalled();
      expect(isOpen()).toBe(true);
    });

    it("toggles a checkbox item, and shows its indicator only while checked", async () => {
      const onCheckedChange = vi.fn();
      const box = (props = {}) =>
        tree(
          {},
          part(
            "MenuCheckboxItem",
            { value: "slug", onCheckedChange, ...props },
            part("MenuItemIndicator"),
            "Slug",
          ),
        );
      await render(box());
      await open();
      const slug = () => named("menuitemcheckbox", "Slug");
      expect([...slug().classList]).toEqual(["tn-menu-checkbox-item"]);
      expect(slug().getAttribute("aria-checked")).toBe("false");

      await press(slug());
      if (!isOpen()) await open();
      expect(onCheckedChange.mock.calls.map(([checked]) => checked)).toEqual([true]);
      expect(slug().getAttribute("aria-checked")).toBe("true");
      expect(slug().querySelector(".tn-menu-item-indicator:not([hidden])")).toBeTruthy();
    });

    it("keeps the choice of a controlled radio group with its owner", async () => {
      const onValueChange = vi.fn();
      const radios = (value: string) =>
        tree(
          {},
          part(
            "MenuRadioGroup",
            { value, onValueChange },
            part("MenuRadioItem", { value: "list" }, "List"),
            part("MenuRadioItem", { value: "grid" }, "Grid"),
          ),
        );
      const checked = () =>
        byRole("menuitemradio")
          .filter((el) => el.getAttribute("aria-checked") === "true")
          .map((el) => el.textContent);
      await render(radios("list"));
      await open();
      await press(named("menuitemradio", "Grid"));
      if (!isOpen()) await open();
      expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(["grid"]);
      expect(checked()).toEqual(["List"]);

      await update(radios("grid"));
      expect(checked()).toEqual(["Grid"]);
    });

    it("opens a submenu with ArrowRight and closes only that with ArrowLeft", async () => {
      await render(
        tree(
          {},
          part(
            "MenuSub",
            {},
            part("MenuSubTrigger", {}, "Move to"),
            part("MenuSubContent", {}, item("Archive")),
          ),
        ),
      );
      button("Actions").focus();
      await keys("ArrowDown", "ArrowRight");
      expect(byRole("menu")).toHaveLength(2);
      const subTrigger = named("menuitem", "Move to");
      expect(subTrigger.matches(":is(.tn-menu-sub-trigger, tenon-menu-sub-trigger)")).toBe(true);
      expect([...byRole("menu")[1].classList]).toContain("tn-menu-content");
      expect(highlighted()).toContain("Archive");

      await keys("ArrowLeft");
      expect(byRole("menuitem").map((el) => el.textContent)).toEqual(["Move to"]);
      expect(isOpen()).toBe(true);
    });

    it("renders an item as a link", async () => {
      await render(tree({}, part("MenuItem", { render: part("a", { href: "/docs" }) }, "Docs")));
      await open();
      const link = named("menuitem", "Docs");
      expect(link.tagName).toBe("A");
      expect(link.getAttribute("href")).toBe("/docs");
      expect([...link.classList]).toContain("tn-menu-item");
    });

    it("stays closed when its owner says so", async () => {
      const onOpenChange = vi.fn();
      await render(tree({ open: false, onOpenChange }, item("Rename")));
      await open();
      expect(onOpenChange.mock.calls.map(([value]) => value)).toEqual([true]);
      expect(isOpen()).toBe(false);

      await update(tree({ open: true, onOpenChange }, item("Rename")));
      expect(isOpen()).toBe(true);
    });

    it("shows items that its owner adds while it is open", async () => {
      await render(tree({}, item("Rename")));
      await open();
      await update(tree({}, item("Rename"), item("Copy")));
      expect(byRole("menuitem").map((el) => el.textContent)).toEqual(["Rename", "Copy"]);
    });

    it("lets an agent choose an item by name", async () => {
      const onAction = vi.fn();
      await render(tree({ onAction }, item("Rename"), item("Copy")));
      const result = await agent.act({
        steps: [
          { ref: "Actions", action: "open" },
          { ref: "Copy", action: "press" },
        ],
      });
      await adapter.settle();
      expect(result.ok, result.error?.message).toBe(true);
      expect(onAction.mock.calls.map(([value]) => value)).toEqual(["copy"]);
    });
  });
}
