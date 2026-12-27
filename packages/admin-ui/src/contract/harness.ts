import { afterEach } from "vitest";
import type { Adapter, PartNode, View } from "./adapter";

/** Renders trees for one contract and presses what they show. Cleans up after each test. */
export function harness(adapter: Adapter) {
  let view: View | undefined;

  afterEach(() => {
    view?.unmount();
    view = undefined;
    document.body.replaceChildren();
  });

  return {
    agent: adapter.createAgent(),

    async render(tree: PartNode): Promise<void> {
      const el = document.body.appendChild(document.createElement("div"));
      view = await adapter.render(el, tree);
      await adapter.settle();
    },

    async update(tree: PartNode): Promise<void> {
      await view!.update(tree);
      await adapter.settle();
    },

    async press(el: HTMLElement): Promise<void> {
      if (!(el as HTMLButtonElement).disabled) el.focus();
      el.click();
      await adapter.settle();
    },

    /** Presses keys on the element that has focus. */
    async keys(...names: string[]): Promise<void> {
      for (const key of names) {
        const init = { key, bubbles: true, cancelable: true, composed: true };
        document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", init));
        document.activeElement!.dispatchEvent(new KeyboardEvent("keyup", init));
        await adapter.settle();
      }
    },
  };
}

/** The visible elements of a role, in the order of the page. */
export function byRole(role: string): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>(`[role="${role}"]`)].filter(
    (el) => !el.closest("[hidden]"),
  );
}

/** The one element of a role with this name, from `aria-label`, `aria-labelledby` or its text. */
export function named(role: string, name: string): HTMLElement {
  const found = byRole(role).filter((el) => nameOf(el) === name);
  if (found.length !== 1) {
    const names = byRole(role).map(nameOf).join(", ");
    throw new Error(
      `${found.length} elements of role ${role} are named "${name}". Found: ${names}`,
    );
  }
  return found[0];
}

export function button(name: string): HTMLButtonElement {
  const found = [...document.querySelectorAll("button")].filter((el) => nameOf(el) === name);
  if (found.length !== 1) throw new Error(`${found.length} buttons are named "${name}"`);
  return found[0];
}

export function textOf(ids: string | null): string {
  return (ids ?? "")
    .split(" ")
    .map((id) => document.getElementById(id)?.textContent?.trim())
    .join(" ");
}

function nameOf(el: Element): string {
  const labelled = el.getAttribute("aria-labelledby");
  return el.getAttribute("aria-label") ?? (labelled ? textOf(labelled) : el.textContent!.trim());
}
