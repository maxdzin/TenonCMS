import { switchPrimitive } from "@ui-sdk/core/switch";
import type { UiSwitchElement } from "@ui-sdk/web/switch";
import "@ui-sdk/web/switch";
import { giveClasses } from "./classes";

giveClasses(switchPrimitive, "switch");

export { createSwitchController } from "@ui-sdk/core/switch";
export type { SwitchController } from "@ui-sdk/core/switch";
export type { SwitchEvents, UiSwitchElement as TenonSwitchElement } from "@ui-sdk/web/switch";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-switch": UiSwitchElement;
  }
}
