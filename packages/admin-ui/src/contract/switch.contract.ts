import { describe, expect, it, vi } from "vitest";
import { part, type Adapter } from "./adapter";
import { byRole, harness } from "./harness";

const tree = (props: Record<string, unknown> = {}) =>
  part("Switch", { "aria-label": "Public", ...props }, part("SwitchThumb"));

/** The behavior of Switch that every adapter MUST share. */
export function switchContract(name: string, adapter: Adapter): void {
  describe(`Switch in ${name}`, () => {
    const { agent, render, update, press } = harness(adapter);
    const control = () => byRole("switch")[0];
    const thumb = () => control().querySelector<HTMLElement>("[class*=thumb]")!;
    const isOn = () => control().getAttribute("aria-checked") === "true";

    it("carries the kit's classes and leaves the default size to the stylesheet", async () => {
      await render(tree());
      expect([...control().classList]).toEqual(["tn-switch"]);
      expect([...thumb().classList]).toEqual(["tn-switch-thumb"]);
      expect(control().hasAttribute("data-size")).toBe(false);
    });

    it("writes the size as a data attribute only", async () => {
      await render(tree({ size: "sm", className: "mine" }));
      expect(control().dataset.size).toBe("sm");
      expect(control().hasAttribute("size")).toBe(false);
      expect([...control().classList].sort()).toEqual(["mine", "tn-switch"]);
    });

    it("turns on with a press and tells its owner once", async () => {
      const onCheckedChange = vi.fn();
      await render(tree({ onCheckedChange }));
      await press(control());

      expect(isOn()).toBe(true);
      expect(control().hasAttribute("data-checked")).toBe(true);
      expect(thumb().hasAttribute("data-checked")).toBe(true);
      expect(onCheckedChange.mock.calls.map(([checked]) => checked)).toEqual([true]);
    });

    it("stays as its owner says when controlled", async () => {
      await render(tree({ checked: false, onCheckedChange: () => {} }));
      await press(control());
      expect(isOn()).toBe(false);

      await update(tree({ checked: true, onCheckedChange: () => {} }));
      expect(isOn()).toBe(true);
    });

    it("ignores presses while disabled", async () => {
      const onCheckedChange = vi.fn();
      await render(tree({ disabled: true, onCheckedChange }));
      await press(control());
      expect(isOn()).toBe(false);
      expect(onCheckedChange).not.toHaveBeenCalled();
    });

    it("can be found by name and turned on by an agent", async () => {
      await render(tree());
      const result = await agent.act({
        steps: [{ ref: "Public", action: "setChecked", args: [true] }],
      });
      await adapter.settle();
      expect(result.ok, result.error?.message).toBe(true);
      expect(isOn()).toBe(true);
    });
  });
}
