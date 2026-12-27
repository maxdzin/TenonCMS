import type { Primitive } from "@ui-sdk/core";
import { providePartAttributes } from "@ui-sdk/web";

/** Parts that the kit leaves unstyled in every framework, and the hidden inputs that forms read. */
const UNSTYLED = new Set([
  "trigger",
  "close",
  "group",
  "radio-group",
  "input",
  "group-input",
  "thumb-input",
  "hidden-input",
]);

/**
 * Gives all parts of a component on the page the kit's classes, as `styled` does in Vue and React.
 * @param own The classes of parts that do not follow the pattern `tn-<name>-<part>`.
 */
export function giveClasses(
  primitive: Primitive,
  name: string,
  own: Record<string, string> = {},
): void {
  if (typeof document === "undefined") return;
  providePartAttributes(document.documentElement, primitive, (slot: string) => {
    if (own[slot]) return { class: own[slot] };
    if (UNSTYLED.has(slot)) return {};
    return { class: slot === "root" ? `tn-${name}` : `tn-${name}-${slot}` };
  });
}
