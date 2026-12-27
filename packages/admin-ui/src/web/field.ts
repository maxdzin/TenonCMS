import { field, fieldSet, fieldGroup } from "@ui-sdk/core/field";
import type { UiFieldElement } from "@ui-sdk/web/field";
import "@ui-sdk/web/field";
import { giveClasses } from "./classes";

giveClasses(field, "field");
giveClasses(fieldSet, "field", { set: "tn-field-set" });
giveClasses(fieldGroup, "field", { group: "tn-field-group" });

export type { UiFieldElement as TenonFieldElement } from "@ui-sdk/web/field";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-field": UiFieldElement;
  }
}
