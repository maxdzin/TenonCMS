import { describe, expect, it, vi } from "vitest";
import { part, type Adapter } from "./adapter";
import { button, byRole, harness, named, textOf } from "./harness";

/** The behavior of Modal in the frameworks that have it. Its `trigger` and `footer` are lists of parts. */
export function modalContract(name: string, adapter: Adapter): void {
  describe(`Modal in ${name}`, () => {
    const { render, update, press } = harness(adapter);
    const tree = (props: Record<string, unknown> = {}) =>
      part(
        "Modal",
        {
          title: "Rename file",
          description: "Links keep working.",
          trigger: [part("DialogTrigger", { className: "tn-button" }, "Rename")],
          footer: [part("DialogClose", { className: "tn-button", value: "done" }, "Done")],
          ...props,
        },
        part("input", { "aria-label": "Name" }),
      );

    it("puts its content between a named header and a footer", async () => {
      await render(tree({ className: "max-w-lg" }));
      await press(button("Rename"));

      const dialog = named("dialog", "Rename file");
      expect(textOf(dialog.getAttribute("aria-describedby"))).toBe("Links keep working.");
      expect([...dialog.classList]).toEqual(["tn-dialog-content", "max-w-lg"]);
      expect(document.querySelectorAll(".tn-dialog-backdrop")).toHaveLength(1);
      expect(dialog.querySelector(".tn-dialog-footer")!.contains(button("Done"))).toBe(true);
      expect(document.activeElement).toBe(dialog.querySelector("input"));
    });

    it("closes with the cross and with the footer, and tells its owner", async () => {
      const onOpenChange = vi.fn();
      await render(tree({ onOpenChange, closeLabel: "Schließen" }));
      await press(button("Rename"));
      await press(button("Schließen"));
      expect(byRole("dialog")).toEqual([]);

      await press(button("Rename"));
      await press(button("Done"));
      expect(byRole("dialog")).toEqual([]);
      expect(onOpenChange.mock.calls.at(-1)![1].returnValue).toBe("done");
    });

    it("opens as its owner says, without a trigger, a footer, a description or a cross", async () => {
      const bare = { trigger: undefined, footer: undefined, description: undefined };
      await render(tree({ ...bare, open: false, closeButton: false }));
      expect(byRole("dialog")).toEqual([]);
      await update(tree({ ...bare, open: true, closeButton: false }));
      expect(document.querySelectorAll("button, .tn-dialog-footer, p")).toHaveLength(0);
      expect(named("dialog", "Rename file")).toBeTruthy();
    });
  });
}
