import { numberInput } from "@ui-sdk/core/number-input";
import type { UiNumberInputElement } from "@ui-sdk/web/number-input";
import "@ui-sdk/web/number-input";
import { giveClasses } from "./classes";

giveClasses(numberInput, "number-input", { group: "tn-number-input-group" });

export { createNumberInputController } from "@ui-sdk/core/number-input";
export type { NumberInputController } from "@ui-sdk/core/number-input";
export type {
  NumberInputEvents,
  UiNumberInputElement as TenonNumberInputElement,
} from "@ui-sdk/web/number-input";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-number-input": UiNumberInputElement;
  }
}
