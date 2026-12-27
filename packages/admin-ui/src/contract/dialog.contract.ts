import { describe, expect, it, vi } from "vitest";
import { part, type Adapter, type PartNode } from "./adapter";
import { button, byRole, harness, named, textOf } from "./harness";

const tree = (props: Record<string, unknown> = {}, ...extra: PartNode[]) =>
  part(
    "Dialog",
    props,
    part("DialogTrigger", { className: "tn-button", "data-variant": "outline" }, "Rename"),
    part("DialogBackdrop"),
    part(
      "DialogContent",
      {},
      part("DialogTitle", {}, "Rename file"),
      part("DialogDescription", {}, "Links keep working."),
      ...extra,
      part("DialogClose", { className: "tn-button", value: "done" }, "Done"),
    ),
  );

/** The behavior of Dialog that every adapter MUST share. */
export function dialogContract(name: string, adapter: Adapter): void {
  describe(`Dialog in ${name}`, () => {
    const { agent, render, update, press, keys } = harness(adapter);
    const isOpen = () => byRole("dialog").length > 0;
    const open = () => press(button("Rename"));

    it("opens from its trigger, named and described by its parts", async () => {
      await render(tree());
      expect(isOpen()).toBe(false);
      await open();
      const dialog = named("dialog", "Rename file");
      expect(dialog.getAttribute("aria-modal")).toBe("true");
      expect(textOf(dialog.getAttribute("aria-describedby"))).toBe("Links keep working.");
      expect(dialog.contains(document.activeElement)).toBe(true);
    });

    it("carries the kit's classes, and lets any part take another one", async () => {
      await render(tree());
      await open();
      expect([...byRole("dialog")[0].classList]).toEqual(["tn-dialog-content"]);
      for (const name of ["backdrop", "title", "description"])
        expect(document.querySelectorAll(`.tn-dialog-${name}`), name).toHaveLength(1);
      expect([...button("Rename").classList]).toEqual(["tn-button"]);
      expect(button("Rename").dataset.variant).toBe("outline");
      expect([...button("Done").classList]).toEqual(["tn-button"]);
    });

    it("closes with a close part, tells its owner which, and returns focus", async () => {
      const onOpenChange = vi.fn();
      await render(tree({ onOpenChange }));
      await open();
      await press(button("Done"));

      expect(isOpen()).toBe(false);
      expect(document.activeElement).toBe(button("Rename"));
      const [value, details] = onOpenChange.mock.calls.at(-1)!;
      expect([value, details.reason, details.returnValue]).toEqual([false, "close-press", "done"]);
    });

    it("closes with Escape and returns focus", async () => {
      await render(tree());
      await open();
      await keys("Escape");
      expect(isOpen()).toBe(false);
      expect(document.activeElement).toBe(button("Rename"));
    });

    it("stays as its owner says when controlled", async () => {
      await render(tree({ open: true, onOpenChange: () => {} }));
      await press(button("Done"));
      expect(isOpen()).toBe(true);

      await update(tree({ open: false, onOpenChange: () => {} }));
      expect(isOpen()).toBe(false);
    });

    it("lets its owner cancel closing for one reason", async () => {
      const onOpenChange = (_: boolean, details: any) =>
        details.reason === "escape-key" && details.cancel();
      await render(tree({ onOpenChange }));
      await open();
      await keys("Escape");
      expect(isOpen()).toBe(true);
      await press(button("Done"));
      expect(isOpen()).toBe(false);
    });

    it("closes a menu inside it first", async () => {
      const menu = part(
        "Menu",
        {},
        part("MenuTrigger", {}, "Actions"),
        part("MenuContent", {}, part("MenuItem", { value: "copy" }, "Copy")),
      );
      await render(tree({}, menu));
      await open();
      await press(button("Actions"));
      expect(byRole("menuitem")).toHaveLength(1);

      await keys("Escape");
      expect(byRole("menuitem")).toHaveLength(0);
      expect(isOpen()).toBe(true);
      expect(document.activeElement).toBe(button("Actions"));

      await keys("Escape");
      expect(isOpen()).toBe(false);
    });

    it("updates its content while it is open", async () => {
      await render(tree());
      await open();
      await update(tree({}, part("p", {}, "Saving")));
      expect(byRole("dialog")[0].textContent).toContain("Saving");
      expect(isOpen()).toBe(true);
    });

    it("can be opened and closed by an agent", async () => {
      await render(tree());
      const result = await agent.act({ steps: [{ ref: "Rename", action: "open" }] });
      await adapter.settle();
      expect(result.ok, result.error?.message).toBe(true);
      expect(isOpen()).toBe(true);

      await agent.act({ steps: [{ ref: "Done", action: "press" }] });
      await adapter.settle();
      expect(isOpen()).toBe(false);
    });
  });
}
