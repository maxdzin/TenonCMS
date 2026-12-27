import { describe, expect, it, vi } from "vitest";
import type { Toaster } from "@ui-sdk/core/toast";
import { part, type Adapter } from "./adapter";
import { button, harness } from "./harness";

type CreateToaster = (options: { duration: number }) => Toaster;

const tree = (toaster: Toaster) =>
  part(
    "ToastRegion",
    { toaster, side: "top", align: "center", "aria-label": "Notifications" },
    part(
      "Toast",
      {},
      part("div", { className: "tn-toast-body" }, part("ToastTitle"), part("ToastDescription")),
      part("ToastAction"),
    ),
  );

/** The behavior of Toast that every adapter MUST share. */
export function toastContract(name: string, adapter: Adapter, create: CreateToaster): void {
  describe(`Toast in ${name}`, () => {
    const { render, press } = harness(adapter);
    const toasts = () => [...document.querySelectorAll<HTMLElement>(".tn-toast")];
    async function region() {
      const toast = create({ duration: Infinity });
      await render(tree(toast));
      return toast;
    }

    it("shows what the toaster says, newest first, with the kit's classes", async () => {
      const toast = await region();
      toast.success("Saved");
      toast.error("Not saved", { description: "The disk is full." });
      await adapter.settle();

      expect(toasts().map((el) => el.dataset.type)).toEqual(["error", "success"]);
      expect(document.querySelector(".tn-toast-region")?.getAttribute("aria-label")).toContain(
        "Notifications",
      );
      const [error, success] = toasts();
      expect(error.querySelector(".tn-toast-title")?.textContent).toBe("Not saved");
      expect(error.querySelector(".tn-toast-description")?.textContent).toBe("The disk is full.");
      // A toast without a description or an action shows no empty parts.
      expect(success.textContent?.trim()).toBe("Saved");
      const visible = (selector: string) =>
        [...success.querySelectorAll<HTMLElement>(selector)].filter(
          (el) => !el.closest("[hidden]"),
        );
      expect(visible(".tn-toast-description")).toEqual([]);
      expect(visible("button")).toEqual([]);
    });

    it("runs the action and closes the toast", async () => {
      const toast = await region();
      const onAction = vi.fn();
      toast("Archived", { action: { label: "Undo", onAction } });
      await adapter.settle();
      expect([...button("Undo").classList]).toEqual(["tn-toast-action"]);

      await press(button("Undo"));
      expect(onAction).toHaveBeenCalledOnce();
      expect(toasts()).toEqual([]);
    });

    it("updates a toast by its id, and closes it", async () => {
      const toast = await region();
      const id = toast.loading("Uploading");
      await adapter.settle();
      expect(toasts()[0].dataset.type).toBe("loading");

      toast.success("Uploaded", { id });
      await adapter.settle();
      expect(toasts().map((el) => [el.dataset.type, el.textContent?.trim()])).toEqual([
        ["success", "Uploaded"],
      ]);

      toast.dismiss(id);
      await adapter.settle();
      expect(toasts()).toEqual([]);
    });
  });
}
