import { describe, expect, it } from "vitest";
import type { createConfirm } from "@ui-sdk/core/alert-dialog";
import { part, type Adapter } from "./adapter";
import { button, byRole, harness, named, textOf } from "./harness";

type CreateConfirm = typeof createConfirm;

const tree = (controller: unknown) =>
  part(
    "AlertDialog",
    { controller },
    part("AlertDialogBackdrop"),
    part(
      "AlertDialogContent",
      {},
      part("AlertDialogTitle", {}, "Delete the file?"),
      part("AlertDialogDescription", {}, "This cannot be undone."),
      part("AlertDialogClose", { className: "tn-button" }, "Cancel"),
      part("AlertDialogClose", { className: "tn-button", value: "confirm" }, "Delete"),
    ),
  );

/** The behavior of AlertDialog that every adapter MUST share. */
export function alertDialogContract(name: string, adapter: Adapter, create: CreateConfirm): void {
  describe(`AlertDialog in ${name}`, () => {
    const { render, press, keys } = harness(adapter);
    /** Asks, and returns a function that reads the answer, `undefined` while there is none. */
    async function ask() {
      const confirm = create();
      await render(tree(confirm.controller));
      let answer: boolean | undefined;
      void confirm().then((yes) => (answer = yes));
      await adapter.settle();
      return () => answer;
    }

    it("asks a question, named, described and with the kit's classes", async () => {
      await ask();
      const dialog = named("alertdialog", "Delete the file?");
      expect(textOf(dialog.getAttribute("aria-describedby"))).toBe("This cannot be undone.");
      expect([...dialog.classList]).toEqual(["tn-alert-dialog-content"]);
      for (const name of ["backdrop", "title", "description"])
        expect(document.querySelectorAll(`.tn-alert-dialog-${name}`), name).toHaveLength(1);
      expect(document.activeElement).toBe(button("Cancel"));
    });

    it("answers yes only for the part that confirms", async () => {
      const answer = await ask();
      expect(answer()).toBeUndefined();
      await press(button("Delete"));
      expect(byRole("alertdialog")).toEqual([]);
      expect(answer()).toBe(true);
    });

    it("answers no for Cancel", async () => {
      const answer = await ask();
      await press(button("Cancel"));
      expect(answer()).toBe(false);
    });

    it("answers no for Escape", async () => {
      const answer = await ask();
      await keys("Escape");
      expect(answer()).toBe(false);
    });

    it("stays open after a press on the backdrop", async () => {
      const answer = await ask();
      const backdrop = document.querySelector<HTMLElement>(".tn-alert-dialog-backdrop")!;
      for (const type of ["pointerdown", "pointerup", "click"])
        backdrop.dispatchEvent(new MouseEvent(type, { bubbles: true, composed: true }));
      await adapter.settle();
      expect(byRole("alertdialog")).toHaveLength(1);
      expect(answer()).toBeUndefined();
    });
  });
}
