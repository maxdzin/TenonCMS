import { combobox } from "@ui-sdk/core/combobox";
import type { UiComboboxElement } from "@ui-sdk/web/combobox";
import "@ui-sdk/web/combobox";
import { giveClasses } from "./classes";

giveClasses(combobox, "combobox", {
  input: "tn-input",
  label: "tn-field-label",
  create: "tn-combobox-item",
  "select-all": "tn-combobox-item",
});

export { createComboboxController } from "@ui-sdk/core/combobox";
export type { ComboboxController } from "@ui-sdk/core/combobox";
export type {
  ComboboxEvents,
  UiComboboxElement as TenonComboboxElement,
} from "@ui-sdk/web/combobox";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-combobox": UiComboboxElement;
  }
}
