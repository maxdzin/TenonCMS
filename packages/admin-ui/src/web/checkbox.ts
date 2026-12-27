import { checkbox, checkboxGroup } from "@ui-sdk/core/checkbox";
import type { UiCheckboxElement } from "@ui-sdk/web/checkbox";
import type { UiCheckboxGroupElement } from "@ui-sdk/web/checkbox";
import "@ui-sdk/web/checkbox";
import { giveClasses } from "./classes";

giveClasses(checkbox, "checkbox");
giveClasses(checkboxGroup, "checkbox", { group: "tn-checkbox-group" });

export { createCheckboxController, createCheckboxGroupController } from "@ui-sdk/core/checkbox";
export type { CheckboxController, CheckboxGroupController } from "@ui-sdk/core/checkbox";
export type {
  CheckboxEvents,
  CheckboxGroupEvents,
  UiCheckboxElement as TenonCheckboxElement,
  UiCheckboxGroupElement as TenonCheckboxGroupElement,
} from "@ui-sdk/web/checkbox";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-checkbox": UiCheckboxElement;
    "tenon-checkbox-group": UiCheckboxGroupElement;
  }
}
