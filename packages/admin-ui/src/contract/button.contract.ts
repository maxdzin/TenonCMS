import type { createAgent } from "@ui-sdk/core/agent";
import { afterEach, describe, expect, it, vi } from "vitest";

/** What a test asks an adapter to render, in no framework's words. */
export interface ButtonCase {
  label: string;
  variant?: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link";
  size?: "default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg";
  className?: string;
  disabled?: boolean;
  /** Renders an `<a>` with this address in place of the button. */
  href?: string;
  onClick?: () => unknown;
}

export interface ButtonAdapter {
  /** Renders into `el` and resolves when the page is up to date. */
  render(el: HTMLElement, options: ButtonCase): Promise<() => void>;
  /** Renders a button with a template ref and returns the element the ref leads to. */
  refElement(el: HTMLElement): Promise<Element | null | undefined>;
  /** Resolves after the framework has applied its pending updates. */
  settle(): Promise<void>;
  createAgent: typeof createAgent;
}

/** The behavior of Button that every adapter MUST share. */
export function buttonContract(name: string, adapter: ButtonAdapter): void {
  describe(`Button in ${name}`, () => {
    const agent = adapter.createAgent();
    let unmount: (() => void) | undefined;

    async function render(options: Omit<ButtonCase, "label"> & { label?: string } = {}) {
      const el = document.body.appendChild(document.createElement("div"));
      unmount = await adapter.render(el, { label: "Save", ...options });
      return el.querySelector<HTMLElement>("button, a")!;
    }

    afterEach(() => {
      unmount?.();
      unmount = undefined;
      document.body.replaceChildren();
    });

    it("renders a native button that does not submit forms", async () => {
      const button = await render();
      expect(button.tagName).toBe("BUTTON");
      expect(button.getAttribute("type")).toBe("button");
      expect(button.textContent).toBe("Save");
    });

    it("carries the kit's class and leaves the default look to the stylesheet", async () => {
      const button = await render();
      expect([...button.classList]).toEqual(["tn-button"]);
      expect(button.hasAttribute("data-variant")).toBe(false);
      expect(button.hasAttribute("data-size")).toBe(false);
    });

    it("writes variant and size as data attributes only", async () => {
      const button = await render({ variant: "ghost", size: "sm" });
      expect(button.dataset).toMatchObject({ variant: "ghost", size: "sm" });
      expect(button.hasAttribute("variant")).toBe(false);
      expect(button.hasAttribute("size")).toBe(false);
    });

    it("keeps a class of the caller next to its own", async () => {
      const button = await render({ className: "mine" });
      expect([...button.classList].sort()).toEqual(["mine", "tn-button"]);
    });

    it("runs the click handler once per press", async () => {
      const onClick = vi.fn();
      (await render({ onClick })).click();
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("ignores presses while disabled", async () => {
      const onClick = vi.fn();
      const button = await render({ onClick, disabled: true });
      button.click();
      expect(button.hasAttribute("disabled")).toBe(true);
      expect(onClick).not.toHaveBeenCalled();
    });

    it("is busy and ignores presses until the handler's promise settles", async () => {
      let finish = () => {};
      const onClick = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
      const button = await render({ onClick });

      button.click();
      await adapter.settle();
      button.click();
      expect(button.getAttribute("aria-busy")).toBe("true");
      expect(onClick).toHaveBeenCalledTimes(1);

      finish();
      await adapter.settle();
      expect(button.hasAttribute("aria-busy")).toBe(false);
    });

    it("renders as a link with the same look", async () => {
      const link = await render({ href: "/docs", variant: "outline", className: "mine" });
      expect(link.tagName).toBe("A");
      expect(link.getAttribute("href")).toBe("/docs");
      expect(link.dataset.variant).toBe("outline");
      expect([...link.classList].sort()).toEqual(["mine", "tn-button"]);
    });

    it("gives a ref access to the element", async () => {
      const el = document.body.appendChild(document.createElement("div"));
      expect(await adapter.refElement(el)).toBe(el.querySelector("button"));
    });

    it("can be found by name and pressed by an agent", async () => {
      const onClick = vi.fn();
      await render({ label: "Publish", onClick });

      const found = agent.snapshot().find((entry) => entry.label === "Publish");
      expect(found?.component).toBe("button");

      const result = await agent.act({ steps: [{ ref: "Publish", action: "press" }] });
      expect(result.ok, result.error?.message).toBe(true);
      expect(onClick).toHaveBeenCalledTimes(1);
    });
  });
}
