import { toggle, toggleGroup } from "@ui-sdk/core/toggle";
import type { UiToggleElement } from "@ui-sdk/web/toggle";
import type { UiToggleGroupElement } from "@ui-sdk/web/toggle";
import "@ui-sdk/web/toggle";
import { giveClasses } from "./classes";

giveClasses(toggle, "toggle", { icon: "" });
giveClasses(toggleGroup, "toggle", { group: "tn-toggle-group" });

export { createToggleController, createToggleGroupController } from "@ui-sdk/core/toggle";
export type { ToggleController, ToggleGroupController } from "@ui-sdk/core/toggle";
export type {
  ToggleEvents,
  ToggleGroupEvents,
  UiToggleElement as TenonToggleElement,
  UiToggleGroupElement as TenonToggleGroupElement,
} from "@ui-sdk/web/toggle";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-toggle": UiToggleElement;
    "tenon-toggle-group": UiToggleGroupElement;
  }
}
