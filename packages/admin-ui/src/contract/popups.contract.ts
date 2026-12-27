import { describe, expect, it, vi } from "vitest";
import { part, type Adapter } from "./adapter";
import { button, byRole, harness, named, textOf } from "./harness";

const one = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const classes = (selector: string) => [...one(selector).classList];

const tooltip = part(
  "Tooltip",
  {},
  part("TooltipTrigger", { className: "tn-button" }, "Save"),
  part("TooltipContent", {}, "Saves the draft", part("TooltipArrow")),
);

const popover = (props: Record<string, unknown> = {}) =>
  part(
    "Popover",
    props,
    part("PopoverTrigger", { className: "tn-button" }, "Filter"),
    part(
      "PopoverContent",
      {},
      part("PopoverTitle", {}, "Filter by"),
      part("PopoverDescription", {}, "Pick a column."),
      part("PopoverClose", { className: "tn-button" }, "Done"),
    ),
  );

const fruits = ["Apple", "Banana", "Cherry"];
const combobox = (props: Record<string, unknown> = {}) =>
  part(
    "Combobox",
    props,
    part("ComboboxInput", { "aria-label": "Fruit" }),
    part(
      "ComboboxContent",
      {},
      part("ComboboxEmpty", {}, "No fruit"),
      part(
        "ComboboxList",
        {},
        ...fruits.map((fruit) =>
          part(
            "ComboboxItem",
            { value: fruit.toLowerCase(), label: fruit, key: fruit },
            fruit,
            part("ComboboxItemIndicator"),
          ),
        ),
      ),
    ),
  );

const calendar = (props: Record<string, unknown> = {}) =>
  part("Calendar", { defaultMonth: "2026-10", locale: "en", ...props });

const sheet = (props: Record<string, unknown> = {}, side?: string) =>
  part(
    "Sheet",
    props,
    part("SheetTrigger", { className: "tn-button" }, "Edit"),
    part("SheetBackdrop"),
    part(
      "SheetContent",
      side ? { side } : {},
      part("SheetTitle", {}, "Edit entry"),
      part("SheetDescription", {}, "Saved with the page."),
      part("SheetClose", { className: "tn-button" }, "Done"),
    ),
  );

/** The behavior of the popups and the calendar that every adapter MUST share. */
export function popupsContract(name: string, adapter: Adapter): void {
  describe(`Popups in ${name}`, () => {
    const { render, update, press, keys } = harness(adapter);

    describe("Tooltip", () => {
      it("shows on keyboard focus, describes its trigger and hides with Escape", async () => {
        await render(tooltip);
        const save = button("Save");
        save.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
        save.focus();
        await adapter.settle();
        expect(one(".tn-tooltip-content").hasAttribute("data-open")).toBe(true);
        expect(textOf(save.getAttribute("aria-describedby"))).toBe("Saves the draft");
        expect(one(".tn-tooltip-content .tn-tooltip-arrow")).not.toBeNull();

        await keys("Escape");
        expect(document.querySelector(".tn-tooltip-content[data-open]")).toBeNull();
        expect(document.activeElement).toBe(save);
      });
    });

    describe("Popover", () => {
      it("opens from its trigger, named by its title, and returns focus", async () => {
        await render(popover());
        expect(byRole("dialog")).toHaveLength(0);
        await press(button("Filter"));
        const content = named("dialog", "Filter by");
        expect([...content.classList]).toEqual(["tn-popover-content"]);
        expect(textOf(content.getAttribute("aria-describedby"))).toBe("Pick a column.");
        expect(classes(".tn-popover-title")).toEqual(["tn-popover-title"]);

        await press(button("Done"));
        expect(byRole("dialog")).toHaveLength(0);
        expect(document.activeElement).toBe(button("Filter"));
      });

      it("stays as its owner says when controlled", async () => {
        const onOpenChange = vi.fn();
        await render(popover({ open: true, onOpenChange }));
        await keys("Escape");
        expect(byRole("dialog")).toHaveLength(1);
        expect(onOpenChange.mock.calls.at(-1)![1].reason).toBe("escape-key");
        await update(popover({ open: false, onOpenChange }));
        expect(byRole("dialog")).toHaveLength(0);
      });
    });

    describe("Combobox", () => {
      const input = () => document.querySelector<HTMLInputElement>("[role=combobox]")!;
      const options = () => byRole("option").map((el) => el.textContent!.trim());
      const type = async (text: string) => {
        input().focus();
        // React sees a new value only through the native setter.
        const { set } = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!;
        set!.call(input(), text);
        input().dispatchEvent(new InputEvent("input", { bubbles: true, data: text }));
        await adapter.settle();
      };

      it("filters while typing and shows when nothing matches", async () => {
        await render(combobox());
        expect([...input().classList]).toEqual(["tn-input"]);
        await type("an");
        expect(options()).toEqual(["Banana"]);
        expect(classes(".tn-combobox-content")).toEqual(["tn-combobox-content"]);

        await type("kiwi");
        expect(options()).toEqual([]);
        expect(one(".tn-combobox-empty").textContent).toBe("No fruit");
      });

      it("chooses with the keyboard and marks the chosen option", async () => {
        const onValueChange = vi.fn();
        await render(combobox({ onValueChange }));
        await type("che");
        await keys("ArrowDown", "Enter");
        expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(["cherry"]);
        expect(input().value).toBe("Cherry");

        await keys("ArrowDown");
        const chosen = byRole("option").filter((el) => el.hasAttribute("data-selected"));
        expect(chosen.map((el) => el.textContent!.trim())).toEqual(["Cherry"]);
        expect([...chosen[0].classList]).toEqual(["tn-combobox-item"]);
      });
    });

    describe("Calendar", () => {
      const day = (date: string) => one(`.tn-calendar-day[data-value="${date}"]`);

      it("renders a month in the kit's look and reports the chosen date", async () => {
        const onValueChange = vi.fn();
        await render(calendar({ onValueChange }));
        expect(one(".tn-calendar-heading").textContent).toBe("October 2026");
        expect(document.querySelectorAll(".tn-calendar-weekday")).toHaveLength(7);

        await press(day("2026-10-16"));
        expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(["2026-10-16"]);
        expect(day("2026-10-16").hasAttribute("data-selected")).toBe(true);
      });

      it("turns to the next month", async () => {
        await render(calendar());
        await press(one("button.tn-calendar-next, .tn-calendar-next button"));
        expect(one(".tn-calendar-heading").textContent).toBe("November 2026");
      });

      it("keeps the date that its owner holds", async () => {
        await render(calendar({ value: "2026-10-05", onValueChange: () => {} }));
        await press(day("2026-10-16"));
        expect(day("2026-10-05").hasAttribute("data-selected")).toBe(true);
        expect(day("2026-10-16").hasAttribute("data-selected")).toBe(false);
      });
    });

    // Custom elements get their classes from the page, and a sheet is a dialog with other ones.
    describe.skipIf(adapter.wrapsNative)("Sheet", () => {
      it("opens from its trigger at the right, named by its title, and returns focus", async () => {
        await render(sheet());
        await press(button("Edit"));
        const content = named("dialog", "Edit entry");
        expect([...content.classList]).toEqual(["tn-sheet-content"]);
        expect(content.dataset.side ?? "right").toBe("right");
        expect(textOf(content.getAttribute("aria-describedby"))).toBe("Saved with the page.");
        expect(classes(".tn-sheet-backdrop")).toEqual(["tn-sheet-backdrop"]);

        await press(button("Done"));
        expect(byRole("dialog")).toHaveLength(0);
        expect(document.activeElement).toBe(button("Edit"));
      });

      it("opens at another side", async () => {
        await render(sheet({ defaultOpen: true }, "left"));
        expect(named("dialog", "Edit entry").dataset.side).toBe("left");
      });
    });
  });
}
