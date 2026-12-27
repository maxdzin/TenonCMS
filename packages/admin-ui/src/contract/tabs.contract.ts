import { describe, expect, it, vi } from "vitest";
import { part, type Adapter } from "./adapter";
import { byRole, harness, named, textOf } from "./harness";

const names = { general: "General", access: "Access", danger: "Danger" };

const tree = (
  props: Record<string, unknown> = {},
  { values = ["general", "access", "danger"], disabled = "" } = {},
) =>
  part(
    "Tabs",
    props,
    part(
      "TabsList",
      { "aria-label": "Settings" },
      ...values.map((value) =>
        part(
          "TabsTab",
          { key: value, value, ...(value === disabled && { disabled: true }) },
          names[value as keyof typeof names],
        ),
      ),
    ),
    ...values.map((value) => part("TabsPanel", { key: value, value }, `The ${value} panel`)),
  );

/** The behavior of Tabs that every adapter MUST share. */
export function tabsContract(name: string, adapter: Adapter): void {
  describe(`Tabs in ${name}`, () => {
    const { agent, render, update, press, keys } = harness(adapter);
    const tab = (label: string) => named("tab", label);
    const selected = () =>
      byRole("tab")
        .filter((el) => el.getAttribute("aria-selected") === "true")
        .map((el) => el.textContent);

    it("shows the first tab, and names the list and the panel", async () => {
      await render(tree());
      expect(named("tablist", "Settings")).toBeTruthy();
      expect(selected()).toEqual(["General"]);
      expect(byRole("tabpanel").map((el) => el.textContent)).toEqual(["The general panel"]);
      expect(textOf(byRole("tabpanel")[0].getAttribute("aria-labelledby"))).toBe("General");
    });

    it("carries the kit's classes", async () => {
      await render(tree());
      expect(tab("General").classList.contains("tn-tabs-tab")).toBe(true);
      expect(byRole("tablist")[0].classList.contains("tn-tabs-list")).toBe(true);
      expect(byRole("tabpanel")[0].classList.contains("tn-tabs-panel")).toBe(true);
      expect(document.querySelectorAll(".tn-tabs")).toHaveLength(1);
    });

    it("shows the panel of a pressed tab and tells its owner why", async () => {
      const onValueChange = vi.fn();
      await render(tree({ defaultValue: "access", onValueChange }));
      await press(tab("Danger"));

      expect(selected()).toEqual(["Danger"]);
      expect(tab("Danger").hasAttribute("data-selected")).toBe(true);
      expect(byRole("tabpanel").at(-1)!.textContent).toBe("The danger panel");
      expect(onValueChange.mock.calls.map(([value, { reason }]) => [value, reason])).toEqual([
        ["danger", "item-press"],
      ]);
    });

    it("moves with the arrow keys and wraps at the ends", async () => {
      await render(tree());
      tab("General").focus();
      await keys("ArrowRight");
      expect(selected()).toEqual(["Access"]);
      expect(document.activeElement).toBe(tab("Access"));
      await keys("ArrowRight", "ArrowRight");
      expect(selected()).toEqual(["General"]);
    });

    it("never selects a disabled tab", async () => {
      await render(tree({}, { disabled: "access" }));
      await press(tab("Access"));
      expect(selected()).toEqual(["General"]);
      expect(tab("Access").getAttribute("aria-disabled")).toBe("true");
    });

    it("stays as its owner says when controlled", async () => {
      await render(tree({ value: "general", onValueChange: () => {} }));
      await press(tab("Access"));
      expect(selected()).toEqual(["General"]);

      await update(tree({ value: "danger", onValueChange: () => {} }));
      expect(selected()).toEqual(["Danger"]);
    });

    it("lets its owner cancel a change", async () => {
      await render(tree({ onValueChange: (_: string, details: any) => details.cancel() }));
      await press(tab("Access"));
      expect(selected()).toEqual(["General"]);
    });

    it("keeps the selected tab when tabs are added and removed around it", async () => {
      await render(tree({ defaultValue: "access" }, { values: ["access"] }));
      await update(tree({ defaultValue: "access" }));
      expect(byRole("tab").map((el) => el.textContent)).toEqual(["General", "Access", "Danger"]);
      expect(selected()).toEqual(["Access"]);

      await update(tree({ defaultValue: "access" }, { values: ["access", "danger"] }));
      expect(byRole("tab").map((el) => el.textContent)).toEqual(["Access", "Danger"]);
      expect(selected()).toEqual(["Access"]);
    });

    it("can be found by name and switched by an agent", async () => {
      await render(tree());
      const result = await agent.act({ steps: [{ ref: "Access", action: "press" }] });
      await adapter.settle();
      expect(result.ok, result.error?.message).toBe(true);
      expect(selected()).toEqual(["Access"]);
    });
  });
}
