import { popover } from "@ui-sdk/core/popover";
import type { UiPopoverElement } from "@ui-sdk/web/popover";
import "@ui-sdk/web/popover";
import { giveClasses } from "./classes";

giveClasses(popover, "popover");

export { createPopoverController } from "@ui-sdk/core/popover";
export type { PopoverController } from "@ui-sdk/core/popover";
export type { PopoverEvents, UiPopoverElement as TenonPopoverElement } from "@ui-sdk/web/popover";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-popover": UiPopoverElement;
  }
}
