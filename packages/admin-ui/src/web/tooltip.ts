import { tooltip } from "@ui-sdk/core/tooltip";
import type { UiTooltipElement } from "@ui-sdk/web/tooltip";
import "@ui-sdk/web/tooltip";
import { giveClasses } from "./classes";

giveClasses(tooltip, "tooltip");

export { createTooltipController } from "@ui-sdk/core/tooltip";
export type { TooltipController } from "@ui-sdk/core/tooltip";
export type { TooltipEvents, UiTooltipElement as TenonTooltipElement } from "@ui-sdk/web/tooltip";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-tooltip": UiTooltipElement;
  }
}
