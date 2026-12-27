import { radioGroup } from "@ui-sdk/core/radio";
import type { UiRadioGroupElement } from "@ui-sdk/web/radio";
import "@ui-sdk/web/radio";
import { giveClasses } from "./classes";

giveClasses(radioGroup, "radio", { group: "tn-radio-group" });

export { createRadioGroupController } from "@ui-sdk/core/radio";
export type { RadioGroupController } from "@ui-sdk/core/radio";
export type {
  RadioGroupEvents,
  UiRadioGroupElement as TenonRadioGroupElement,
} from "@ui-sdk/web/radio";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-radio-group": UiRadioGroupElement;
  }
}
