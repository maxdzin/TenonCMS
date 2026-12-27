import type { UiCollapsibleElement } from "@ui-sdk/web/collapsible";
import "@ui-sdk/web/collapsible";

export { createCollapsibleController } from "@ui-sdk/core/collapsible";
export type { CollapsibleController } from "@ui-sdk/core/collapsible";
export type {
  CollapsibleEvents,
  UiCollapsibleElement as TenonCollapsibleElement,
} from "@ui-sdk/web/collapsible";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-collapsible": UiCollapsibleElement;
  }
}
