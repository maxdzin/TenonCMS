import { describe, expect, it, vi } from "vitest";
import { part, type Adapter, type PartNode } from "./adapter";
import { button, byRole, harness, named, textOf } from "./harness";

const checkbox = (props: Record<string, unknown> = {}) =>
  part("Checkbox", { "aria-label": "Agree", ...props }, part("CheckboxIndicator"));

const radios = (props: Record<string, unknown> = {}) =>
  part(
    "RadioGroup",
    { "aria-label": "Speed", ...props },
    part("Radio", { value: "slow", "aria-label": "Slow" }, part("RadioIndicator")),
    part("Radio", { value: "fast", "aria-label": "Fast" }, part("RadioIndicator")),
  );

const toggles = (props: Record<string, unknown> = {}) =>
  part(
    "ToggleGroup",
    { "aria-label": "View", ...props },
    part("Toggle", { value: "grid" }, "Grid"),
    part("Toggle", { value: "list" }, "List"),
  );

const isChecked = (el: Element) => el.getAttribute("aria-checked");
const pressed = (name: string) => button(name).getAttribute("aria-pressed");
const one = (selector: string) => document.querySelector<HTMLElement>(selector)!;

/** The behavior of the simple controls that every adapter MUST share. */
export function controlsContract(name: string, adapter: Adapter): void {
  describe(`Simple controls in ${name}`, () => {
    const { agent, render, update, press, keys } = harness(adapter);

    describe("Checkbox", () => {
      it("shows its indicator only while checked", async () => {
        const onCheckedChange = vi.fn();
        await render(checkbox({ onCheckedChange }));
        const box = named("checkbox", "Agree");
        expect([...box.classList]).toEqual(["tn-checkbox"]);
        await press(box);

        expect(isChecked(box)).toBe("true");
        expect(one(".tn-checkbox-indicator").hasAttribute("data-checked")).toBe(true);
        expect(onCheckedChange.mock.calls.map(([on]) => on)).toEqual([true]);
      });

      it("shows a mixed state from its owner", async () => {
        const onCheckedChange = () => {};
        await render(checkbox({ checked: "indeterminate", onCheckedChange }));
        expect(isChecked(named("checkbox", "Agree"))).toBe("mixed");
        expect(one(".tn-checkbox-indicator").hasAttribute("data-indeterminate")).toBe(true);
        await update(checkbox({ checked: true, onCheckedChange }));
        expect(isChecked(named("checkbox", "Agree"))).toBe("true");
      });

      it("ignores presses while disabled", async () => {
        await render(checkbox({ disabled: true }));
        await press(named("checkbox", "Agree"));
        expect(isChecked(named("checkbox", "Agree"))).toBe("false");
      });

      it("can be checked by an agent", async () => {
        await render(checkbox());
        const result = await agent.act({
          steps: [{ ref: "Agree", action: "setChecked", args: [true] }],
        });
        await adapter.settle();
        expect(result.ok, result.error?.message).toBe(true);
        expect(isChecked(named("checkbox", "Agree"))).toBe("true");
      });
    });

    describe("RadioGroup", () => {
      it("checks one radio at a time and moves with the arrow keys", async () => {
        const onValueChange = vi.fn();
        await render(radios({ defaultValue: "slow", onValueChange }));
        expect([...byRole("radiogroup")[0].classList]).toEqual(["tn-radio-group"]);
        expect([...named("radio", "Slow").classList]).toEqual(["tn-radio"]);
        named("radio", "Slow").focus();
        await keys("ArrowDown");

        expect(byRole("radio").map(isChecked)).toEqual(["false", "true"]);
        expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(["fast"]);
      });
    });

    describe("Toggle", () => {
      it("reports whether it is pressed and carries its look", async () => {
        await render(part("Toggle", { variant: "outline", size: "sm" }, "Title"));
        const toggle = button("Title");
        expect([toggle.dataset.variant, toggle.dataset.size]).toEqual(["outline", "sm"]);
        await press(toggle);
        expect(pressed("Title")).toBe("true");
        await press(toggle);
        expect(pressed("Title")).toBe("false");
      });

      it("gives a group one value at a time", async () => {
        const onValueChange = vi.fn();
        await render(toggles({ defaultValue: ["grid"], size: "lg", onValueChange }));
        expect(one(".tn-toggle-group").dataset.size).toBe("lg");
        await press(button("List"));
        expect([pressed("Grid"), pressed("List")]).toEqual(["false", "true"]);
        expect(onValueChange.mock.calls.map(([value]) => value)).toEqual([["list"]]);
      });

      it("keeps the last toggle of a group pressed when it cannot be deselected", async () => {
        await render(toggles({ defaultValue: ["grid"], deselectable: false }));
        await press(button("Grid"));
        expect(pressed("Grid")).toBe("true");
      });

      it("presses several toggles of a group with `multiple`", async () => {
        await render(toggles({ defaultValue: ["grid"], multiple: true }));
        await press(button("List"));
        expect([pressed("Grid"), pressed("List")]).toEqual(["true", "true"]);
      });
    });

    describe("Slider", () => {
      const slider = (props: Record<string, unknown>) =>
        part(
          "Slider",
          props,
          part(
            "SliderControl",
            {},
            part(
              "SliderTrack",
              {},
              part("SliderIndicator"),
              part("SliderThumb", { "aria-label": "Volume" }),
            ),
          ),
        );

      it("moves with the arrow keys and stays between its ends", async () => {
        const onValueChange = vi.fn();
        await render(slider({ defaultValue: 90, min: 0, max: 100, step: 10, onValueChange }));
        expect(one(".tn-slider-thumb")).not.toBeNull();
        one("input[type=range]").focus();
        await keys("ArrowRight", "ArrowRight");
        expect(onValueChange.mock.calls.map(([value]) => value)).toEqual([100]);
      });
    });

    describe("NumberInput", () => {
      const field = (props: Record<string, unknown>) =>
        part(
          "NumberInput",
          props,
          part(
            "NumberInputGroup",
            {},
            number("NumberInputDecrement", "Less"),
            adapter.wrapsNative
              ? part("NumberInputControl", {}, part("input", { "aria-label": "Amount" }))
              : part("NumberInputControl", { "aria-label": "Amount" }),
            number("NumberInputIncrement", "More"),
          ),
        );
      const number = (name: string, label: string): PartNode =>
        adapter.wrapsNative
          ? part(name, {}, part("button", { "aria-label": label }))
          : part(name, { "aria-label": label });

      it("steps with its buttons and stops at the ends", async () => {
        const onValueChange = vi.fn();
        await render(field({ defaultValue: 1, max: 2, onValueChange }));
        const input = one("[aria-label=Amount]") as HTMLInputElement;
        expect([...input.classList]).toEqual(["tn-number-input-control"]);
        await press(one("[aria-label=More]"));
        await press(one("[aria-label=More]"));
        expect(input.value).toBe("2");
        expect(onValueChange.mock.calls.map(([value]) => value)).toEqual([2]);
      });
    });

    describe("Field", () => {
      const input = (props: Record<string, unknown> = {}): PartNode =>
        adapter.wrapsNative ? part("Input", {}, part("input", props)) : part("Input", props);
      const tree = (props: Record<string, unknown> = {}, ...more: PartNode[]) =>
        part(
          "Field",
          props,
          part("FieldLabel", {}, "Title"),
          input(),
          part("FieldDescription", {}, "Shown in lists."),
          ...more,
        );
      const control = () => one("input");

      it("names and describes the control inside", async () => {
        await render(tree());
        expect(one(".tn-field-label").textContent!.trim()).toBe("Title");
        expect(textOf(control().getAttribute("aria-labelledby"))).toBe("Title");
        expect(textOf(control().getAttribute("aria-describedby"))).toBe("Shown in lists.");
        expect(control().classList.contains("tn-input")).toBe(true);
      });

      it("marks the control invalid and describes it with the error", async () => {
        await render(tree({ invalid: true }, part("FieldError", { match: true }, "Too long")));
        expect(control().getAttribute("aria-invalid")).toBe("true");
        expect(textOf(control().getAttribute("aria-describedby"))).toContain("Too long");
        expect(one(".tn-field").hasAttribute("data-invalid")).toBe(true);
      });

      it("disables the control inside", async () => {
        await render(tree({ disabled: true }));
        expect((control() as HTMLInputElement).disabled).toBe(true);
      });
    });

    describe("OTPInput", () => {
      it("fills its slots from one input and reports the full code", async () => {
        const onValueCommit = vi.fn();
        await render(
          part(
            "OTPInput",
            { maxLength: 3, "aria-label": "Code", onValueCommit },
            part("OTPInputGroup", {}, ...[0, 1, 2].map((index) => part("OTPInputSlot", { index }))),
          ),
        );
        const input = one("input") as HTMLInputElement;
        input.focus();
        input.value = "123";
        input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText" }));
        await adapter.settle();

        const slots = [...document.querySelectorAll(".tn-otp-input-slot")];
        expect(slots.map((slot) => slot.textContent!.trim())).toEqual(["1", "2", "3"]);
        expect(onValueCommit.mock.calls.map(([code]) => code)).toEqual(["123"]);
      });
    });

    describe("Collapsible", () => {
      it("shows its panel with a press on the trigger", async () => {
        await render(
          part(
            "Collapsible",
            {},
            part("CollapsibleTrigger", {}, "More"),
            part("CollapsiblePanel", {}, "Details"),
          ),
        );
        const visible = () =>
          [...document.querySelectorAll("[data-open]")].some((el) => el.textContent === "Details");
        expect(visible()).toBe(false);
        await press(button("More"));
        expect(visible()).toBe(true);
        expect(button("More").getAttribute("aria-expanded")).toBe("true");
      });
    });

    describe("Progress", () => {
      it("reports its value", async () => {
        await render(
          part(
            "Progress",
            { value: 40, "aria-label": "Upload" },
            part("ProgressTrack", {}, part("ProgressIndicator")),
          ),
        );
        expect(named("progressbar", "Upload").getAttribute("aria-valuenow")).toBe("40");
        expect(one(".tn-progress-indicator")).not.toBeNull();
      });
    });
  });
}
