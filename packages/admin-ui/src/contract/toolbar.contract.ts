import { describe, expect, it, vi } from "vitest";
import { part, type Adapter } from "./adapter";
import { button, byRole, harness, named } from "./harness";

const tree = (props: Record<string, unknown> = {}, onClick = () => {}) =>
  part(
    "Toolbar",
    { "aria-label": "Post", ...props },
    part("ToolbarButton", { key: "save", onClick }, "Save"),
    part("ToolbarButton", { key: "undo", disabled: true }, "Undo"),
    part("ToolbarButton", { key: "close" }, "Close"),
  );

/** The behavior of Toolbar that every adapter MUST share. It has no look: its controls bring theirs. */
export function toolbarContract(name: string, adapter: Adapter): void {
  describe(`Toolbar in ${name}`, () => {
    const { render, press, keys } = harness(adapter);
    const tabStops = () =>
      [...document.querySelectorAll("button")].filter((el) => el.tabIndex === 0).length;
    const focus = () => document.activeElement!.textContent;

    it("has a name and one tab stop", async () => {
      await render(tree());
      expect(named("toolbar", "Post")).toBeTruthy();
      expect(byRole("toolbar")).toHaveLength(1);
      expect(tabStops()).toBe(1);
    });

    it("moves with the arrow keys, over disabled buttons too, and wraps with `loop`", async () => {
      await render(tree({ loop: true }));
      button("Save").focus();
      await keys("ArrowRight");
      expect(focus()).toBe("Undo");
      await keys("ArrowRight");
      expect(focus()).toBe("Close");
      await keys("ArrowRight");
      expect(focus()).toBe("Save");
      expect(tabStops()).toBe(1);
    });

    it("presses a button once, and a disabled one never", async () => {
      const onClick = vi.fn();
      await render(tree({}, onClick));
      await press(button("Save"));
      await press(button("Undo"));
      expect(onClick).toHaveBeenCalledOnce();
      expect(button("Undo").getAttribute("aria-disabled")).toBe("true");
    });
  });
}
